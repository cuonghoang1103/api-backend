/**
 * CSD201 — 🧪 Lab 1 — LabFlow Equipment Desk with Linked Lists & Java List API / 🧪 Lab 1 — Quầy thiết bị LabFlow bằng danh sách liên kết & Java List API
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-csd201/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (soat/csd201-lab-1.v*.md). Ghép bằng ghep-lab-academy.mjs 2026-12-06T15:52.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-csd201/chay/csd201-lab-1/. SINH LẠI bằng ghep.mjs của làn — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 1 — LabFlow Equipment Desk with Linked Lists & Java List API|||🧪 Lab 1 — Quầy thiết bị LabFlow bằng danh sách liên kết & Java List API",
  slug: "csd201-lab-1",
  type: 'EXERCISE',
  description: "Đề PE thu nhỏ Chương 1 trên bộ dữ liệu thiết bị LabFlow: tự cài danh sách liên kết đơn, đôi có nút lính canh, vòng đơn, bắt lỗi tail và ==, và sửa lỗi Java List API bằng Java 8.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lab 1 · Lists &amp; Linked Lists</span>
<h2>Build the LabFlow equipment desk like a real CSD201 practical exam</h2>
<p class="lead">Finish the warm-up exercises in <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-on-ch1">Lesson 1.6</a> first, then step into this mini Practical Exam (PE) project. You will build, debug, and test every Chapter 1 data structure — singly linked list, doubly linked list with sentinels, circular linked list, and Java List API — in pure Java 8 on real LabFlow equipment data, writing graded output files <code>f1.txt</code> through <code>f6.txt</code>.</p>

<h3>🎬 Scenario</h3>
<p>Imagine it is week 3 of your SWP391 project <strong>LabFlow</strong> (the FPTU lab booking and IoT hardware lending system). The hardware desk needs a lightweight offline Java 8 tool to manage loanable kits — Arduino boards, ESP32 kits, oscilloscopes, power supplies — plus a student duty roster for checking kits in and out. Your team lead hands you a starter project shaped like a simulated <strong>CSD201 Practical Exam (PE)</strong> (85 minutes in the syllabus, 30% of the course grade, see <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-on-pe">Lesson 9.1</a> and the <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-final-exam-pe">PE overview</a>): the classes, menu-driven <code>Main</code>, and input file <code>devices.in</code> are already provided, and every function <code>f1()</code>–<code>f6()</code> writes its result to a text file <code>f1.txt</code>–<code>f6.txt</code> for automated checking.</p>
<p>Before coding, keep three everyday mental models in mind:</p>
<ul>
<li><strong>Singly linked list = a train of coupled cars.</strong> Each car only has a coupler to the next car. To reach car 5 you must walk through cars 1–4 (<code>O(n)</code>). Keeping a <code>tail</code> pointer is like knowing which car is last so you can hook a new car at the end in <code>O(1)</code> — yet unhooking the last car still forces you to walk from the locomotive to find the second-to-last car (<code>O(n)</code>).</li>
<li><strong>Doubly linked list with sentinels = a row of two-way seats between two fixed guard posts (<code>header</code> and <code>trailer</code>).</strong> Because every real seat sits strictly between two neighbors, removing or inserting a seat never asks "am I at the wall?" — zero <code>null</code> special cases, pure <code>O(1)</code>.</li>
<li><strong>Circular linked list = a rotating lab-duty turntable.</strong> There is no <code>null</code> end. Holding only <code>tail</code> gives you both the back (<code>tail</code>) and the front (<code>tail.next</code>), so rotating the next student to the front is a single assignment: <code>tail = tail.next</code> in <code>O(1)</code>.</li>
</ul>
<div class="note-ct"><strong>Real-world reliability &amp; security note:</strong> In production backends (including Express/Java services behind Cloudflare on cuongthai.com, where Cloudflare cuts requests after roughly 100–125 seconds with error 524), a hidden <code>O(n²)</code> loop like <code>linkedList.get(i)</code> or a cyclic pointer bug that causes an infinite loop is not just a school bug — an attacker sending a large payload can freeze a worker thread (algorithmic complexity denial of service). Tasks 2, 4, and 6 train you to catch and eliminate those bugs before they ever ship.</div>
<p><strong>Prerequisite lessons covered:</strong> <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-slide-csd4-1">1.A Slides 1–23</a>, <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-mang">1.1 Arrays &amp; dynamic arrays</a>, <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-linked-list">1.2 Singly, circular &amp; doubly linked lists</a>, <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-doubly-sentinel">1.3 Doubly linked list &amp; sentinels</a>, <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-java-list-api">1.4 ArrayList vs LinkedList</a>, <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-luyen-tap-list">1.5 Three classic list problems</a>, and <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-on-ch1">1.6 Chapter 1 practice</a> (do 1.6 first; this lab uses a brand-new <code>Device</code> dataset and full PE file workflow). <strong>Estimated time:</strong> 75–90 minutes.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1 · f1</span><span class="lz-t">Filter-load to tail</span><span class="lz-d">Read <code>devices.in</code>, skip invalid fees and <code>TMP</code> items, append in <code>O(1)</code> with accurate <code>head</code>/<code>tail</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2 · f2</span><span class="lz-t">Debug broken delete</span><span class="lz-d">Diagnose and fix two silent bugs in starter code: <code>==</code> on <code>String</code> and stale <code>tail</code> after deletion.</span></div>
<div class="lz-step"><span class="lz-k">Task 3 · f3</span><span class="lz-t">Insert &amp; reverse k</span><span class="lz-d">Insert after a target code (updating <code>tail</code> if needed) and reverse the first <code>k</code> nodes in place in <code>O(k)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 4 · f4</span><span class="lz-t">Cycle &amp; rotate k</span><span class="lz-d">Detect a corrupted cycle with Floyd's two pointers and rotate the queue right by <code>k</code> slots in place in <code>O(n)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 5 · f5</span><span class="lz-t">Doubly &amp; circular debug</span><span class="lz-d">Implement sentinel-based <code>moveToFront</code>/<code>removeLast</code>, add <code>O(1)</code> <code>rotate</code>, and fix the 1-node ring bug in <code>removeFirst</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 6 · f6</span><span class="lz-t">Java List API fixes</span><span class="lz-d">Count <code>O(n)</code> single-pass steps vs <code>O(n²)</code> indexed hops, fix <code>ConcurrentModificationException</code> with <code>Iterator.remove()</code>, and fix <code>ArrayList.remove</code>.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After finishing this lab without peeking at the solution, you will be able to:</p>
<ul>
<li>Build and compile a default-package Java 8 PE-style project from scratch, reading structured data from <code>devices.in</code> and writing exact graded outputs <code>f1.txt</code>–<code>f6.txt</code>.</li>
<li>Maintain <code>head</code> and <code>tail</code> invariants across every edge case: empty list, single-node list, middle mutation, and tail mutation.</li>
<li>Diagnose real pointer and Java traps from symptoms: string comparison with <code>==</code>, ghost nodes caused by stale <code>tail</code>, accidental pointer cycles, and fail-fast <code>ConcurrentModificationException</code>.</li>
<li>Implement all three linked-list variants taught in Chapter 1 (singly, doubly with <code>header</code>/<code>trailer</code> sentinels, and circular with <code>tail</code> only) and state the Big-O cost of every operation.</li>
</ul>
<div class="callout ok"><p><strong>Lab-wide Done when:</strong></p><ul><li>Every <code>.java</code> file compiles cleanly with Java 8 syntax (no <code>var</code>, no arrow <code>switch</code>, no <code>List.of</code>, no external libraries).</li><li>Running <code>Main</code> and choosing <code>7</code> then <code>0</code> produces <code>f1.txt</code> through <code>f6.txt</code> matching every expected output block below line-for-line.</li><li>Running the starter self-check suite <code>KiemTra</code> (included in Setup below — no need to open the reference solution) prints <code>PASS</code> for all 30 checks and ends with <code>ALL TESTS PASSED</code>.</li></ul></div>

<h3>🧰 Setup</h3>
<p><strong>Tools needed:</strong> JDK 8 (or newer, writing strictly Java 8 syntax — see <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-cai-dat">Lesson 0.4</a> to install JDK &amp; Eclipse) and a terminal or Eclipse workspace. Keep all files in the <strong>default package</strong> (no <code>package ...;</code> line at the top), just like a standard PE project.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Data &amp; model</span><span class="lz-v"><code>devices.in</code> (raw records) + <code>Device.java</code> (code, name, fee) + <code>Node.java</code> (singly linked node).</span></div>
<div class="lz-layer"><span class="lz-k">Custom structures</span><span class="lz-v"><code>DeviceList.java</code> (singly, tasks 1–4) · <code>DoublySentinelList.java</code> &amp; <code>CircularRoster.java</code> (task 5).</span></div>
<div class="lz-layer"><span class="lz-k">JDK List layer</span><span class="lz-v"><code>JavaListBench.java</code> (task 6: <code>LinkedList</code>, <code>ArrayList</code>, and <code>Iterator</code> safe removal).</span></div>
<div class="lz-layer"><span class="lz-k">PE runner &amp; grader</span><span class="lz-v"><code>Main.java</code> (menu 1–7, writes <code>f1.txt</code>–<code>f6.txt</code>) + <code>KiemTra.java</code> (30 automated PASS/FAIL assertions, provided in Setup).</span></div>
</div>

<p>Create a working folder <code>lab1-labflow/</code> with the starter files below, then compile and run from inside that folder:</p>
<pre><code class="language-bash">mkdir lab1-labflow
cd lab1-labflow
# Place devices.in and the 8 starter .java files (including KiemTra.java) here
javac *.java
java Main</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>lab1-labflow/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete csd201-lab-1 starter kit (9 starter files)
# Run this inside the lab1-labflow/ folder you created above

cat &gt; CircularRoster.java &lt;&lt;'EOF'
public class CircularRoster {
    public static class RNode {
        public String student;
        public int slotsLeft;
        public RNode next;

        public RNode(String student, int slotsLeft) {
            this.student = student;
            this.slotsLeft = slotsLeft;
        }
    }

    public RNode tail;
    private int size;

    public boolean isEmpty() {
        return tail == null;
    }

    public int size() {
        return size;
    }

    // Them vao cuoi danh sach vong trong O(1), chi giu con tro tail (tail.next la nut dau)
    public void addLast(String student, int slotsLeft) {
        RNode q = new RNode(student, slotsLeft);
        if (tail == null) {
            q.next = q;
            tail = q;
        } else {
            q.next = tail.next;
            tail.next = q;
            tail = q;
        }
        size++;
    }

    public RNode first() {
        return isEmpty() ? null : tail.next;
    }

    // Nhiem vu 5b: xoay vong O(1) — dua nguoi dung dau (tail.next) ra cuoi hang
    public void rotate() {
        // TODO: neu khong rong, doi tail sang tail.next
    }

    // Nhiem vu 5b — MA CO Y HONG: thieu nhanh xu ly vong con dung 1 nut (head == tail)
    // Khi xoa nut cuoi cung, tail van khac null va tu tro ve chinh no -&gt; lap vo han
    public RNode removeFirst() {
        if (tail == null) {
            return null;
        }
        RNode head = tail.next;
        tail.next = head.next;
        size--;
        return head;
    }
}
EOF

cat &gt; Device.java &lt;&lt;'EOF'
public class Device {
    public String code;
    public String name;
    public int fee;

    public Device(String code, String name, int fee) {
        this.code = code;
        this.name = name;
        this.fee = fee;
    }

    @Override
    public String toString() {
        return "(" + code + "," + name + "," + fee + ")";
    }
}
EOF

cat &gt; DeviceList.java &lt;&lt;'EOF'
import java.io.BufferedReader;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStreamReader;

public class DeviceList {
    public Node head;
    public Node tail;

    public boolean isEmpty() {
        return head == null;
    }

    public void clear() {
        head = null;
        tail = null;
    }

    public int size() {
        int n = 0;
        for (Node p = head; p != null; p = p.next) {
            n++;
        }
        return n;
    }

    public String toLine() {
        if (isEmpty()) {
            return "(empty)";
        }
        StringBuilder sb = new StringBuilder();
        for (Node p = head; p != null; p = p.next) {
            if (sb.length() &gt; 0) {
                sb.append(' ');
            }
            sb.append(p.info.toString());
        }
        return sb.toString();
    }

    public void loadFromFile(String path) throws IOException {
        clear();
        BufferedReader br = new BufferedReader(
                new InputStreamReader(new FileInputStream(path), "UTF-8"));
        try {
            String line;
            while ((line = br.readLine()) != null) {
                line = line.trim();
                if (line.isEmpty()) {
                    continue;
                }
                String[] parts = line.split("&#92;&#92;s+");
                if (parts.length &lt; 3) {
                    continue;
                }
                String code = parts[0];
                String name = parts[1];
                int fee = Integer.parseInt(parts[2]);
                addLastValid(code, name, fee);
            }
        } finally {
            br.close();
        }
    }

    // Helper dung cho cac bai kiem thu va chuan bi du lieu
    public void addLastRaw(Device d) {
        Node q = new Node(d, null);
        if (isEmpty()) {
            head = tail = q;
        } else {
            tail.next = q;
            tail = q;
        }
    }

    // Nhiem vu 1 (f1): chi them vao cuoi khi fee &gt; 0 va code KHONG bat dau bang "TMP"
    public void addLastValid(String code, String name, int fee) {
        // TODO: bo qua thiet bi khong hop le; them vao cuoi trong O(1) va cap nhat head/tail
    }

    // Nhiem vu 2 (f2) — MA CO Y HONG: sua 2 loi am tham trong ham xoa nay
    // Loi 1: so sanh chuoi bang == thay vi .equals(...)
    // Loi 2: quen cap nhat tail khi xoa nut cuoi hoac nut duy nhat
    public boolean removeByCode(String code) {
        if (isEmpty() || code == null) {
            return false;
        }
        if (head.info.code == code) {
            head = head.next;
            return true;
        }
        Node prev = head;
        Node cur = head.next;
        while (cur != null) {
            if (cur.info.code == code) {
                prev.next = cur.next;
                return true;
            }
            prev = cur;
            cur = cur.next;
        }
        return false;
    }

    // Nhiem vu 3a (f3): chen thiet bi x ngay SAU nut co ma targetCode
    // Neu khong tim thay targetCode (hoac danh sach rong), them x vao cuoi danh sach
    public void insertAfterCode(String targetCode, Device x) {
        // TODO: tim nut co code bang targetCode; chen ngay sau no; nho cap nhat tail neu can
    }

    // Nhiem vu 3b (f3): dao nguoc k nut DAU TIEN tai cho — O(min(k, n)) thoi gian, O(1) bo nho phu
    // Neu k &lt;= 1 hoac danh sach it hon 2 nut thi giu nguyen; neu k &gt;= size thi dao toan bo
    public void reverseFirstK(int k) {
        // TODO: dung 3 con tro prev/cur/nxt dao toi da k nut dau, noi lai voi phan duoi va cap nhat head/tail
    }

    // Nhiem vu 4a (f4): phat hien chu trinh bang thuat toan Floyd (rua va tho), O(n) thoi gian, O(1) bo nho
    public static boolean hasCycle(Node start) {
        // TODO: dung slow (+1) va fast (+2)
        return false;
    }

    // Nhiem vu 4b (f4): xoay danh sach sang phai k buoc tai cho — O(n) thoi gian, O(1) bo nho phu
    // Tai su dung cac nut goc (khong tao Node moi), xu ly k &gt;= size bang k % n, cap nhat head va tail
    public void rotateRight(int k) {
        // TODO: tinh do dai n, steps = k % n, tim newTail o vi tri n - steps - 1, noi vong tam roi cat tai newTail
    }

    // Dem so buoc nhay con tro khi doc vi tri index tren danh sach don (phuc vu Nhiem vu 6)
    public int hopsToIndex(int index) {
        int hops = 0;
        Node p = head;
        while (p != null &amp;&amp; hops &lt; index) {
            p = p.next;
            hops++;
        }
        return hops;
    }
}
EOF

cat &gt; DoublySentinelList.java &lt;&lt;'EOF'
public class DoublySentinelList {
    public static class DNode {
        public Device info;
        public DNode prev;
        public DNode next;

        public DNode(Device info, DNode prev, DNode next) {
            this.info = info;
            this.prev = prev;
            this.next = next;
        }
    }

    public final DNode header;
    public final DNode trailer;
    private int size;

    public DoublySentinelList() {
        header = new DNode(null, null, null);
        trailer = new DNode(null, header, null);
        header.next = trailer;
        size = 0;
    }

    public int size() {
        return size;
    }

    public boolean isEmpty() {
        return size == 0;
    }

    // Nhiem vu 5a: chen x vao giua nut p (truoc) va s (sau) trong O(1)
    public DNode addBetween(Device x, DNode p, DNode s) {
        // TODO: tao nut moi noi hai chieu voi p va s, tang size
        return null;
    }

    public DNode addFirst(Device x) {
        return addBetween(x, header, header.next);
    }

    public DNode addLast(Device x) {
        return addBetween(x, trailer.prev, trailer);
    }

    // Nhiem vu 5a: thao nut n (khong phai header/trailer) trong O(1)
    public Device remove(DNode n) {
        // TODO: cap nhat n.prev.next va n.next.prev, giam size, tra ve n.info
        return null;
    }

    public Device removeLast() {
        if (isEmpty()) {
            return null;
        }
        return remove(trailer.prev);
    }

    // Nhiem vu 5a: dua nut n dang co san trong danh sach len ngay sau header trong O(1)
    // Khong goi remove(n) roi addBetween(...) (lam lech size va cap phat nut moi); chi noi lai lien ket tai cho
    public void moveToFront(DNode n) {
        // TODO: thao n khoi hai hang xom cu va noi vao giua header va header.next (giu nguyen size, khong tao DNode moi)
    }

    public String forwardLine() {
        if (isEmpty()) {
            return "(empty)";
        }
        StringBuilder sb = new StringBuilder();
        for (DNode p = header.next; p != trailer; p = p.next) {
            if (sb.length() &gt; 0) {
                sb.append(' ');
            }
            sb.append(p.info.toString());
        }
        return sb.toString();
    }

    public String backwardLine() {
        if (isEmpty()) {
            return "(empty)";
        }
        StringBuilder sb = new StringBuilder();
        for (DNode p = trailer.prev; p != header; p = p.prev) {
            if (sb.length() &gt; 0) {
                sb.append(' ');
            }
            sb.append(p.info.toString());
        }
        return sb.toString();
    }
}
EOF

cat &gt; JavaListBench.java &lt;&lt;'EOF'
import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedList;
import java.util.List;

public class JavaListBench {
    // Nhiem vu 6a: duyet 1 luot bang for-each (Iterator), tra ve {sumFees, steps} trong O(n)
    public static long[] sumFeesForEach(List&lt;Device&gt; list) {
        // TODO: dung vong for-each cong don d.fee vao sum va tang steps++ moi phan tu
        return new long[] { 0L, 0L };
    }

    // Nhiem vu 6b — MA CO Y HONG: goi list.remove(d) ben trong for-each se nem ConcurrentModificationException
    public static int removeOverFee(LinkedList&lt;Device&gt; list, int maxFee) {
        int removed = 0;
        for (Device d : list) {
            if (d.fee &gt; maxFee) {
                list.remove(d);
                removed++;
            }
        }
        return removed;
    }

    // Nhiem vu 6c: xoa dung GIA TRI feeValue khoi ArrayList&lt;Integer&gt; (khong xoa nham theo chi so)
    public static boolean removeFeeValue(ArrayList&lt;Integer&gt; fees, int feeValue) {
        // TODO: xoa dung gia tri feeValue (can than remove(int) vs remove(Object))
        return false;
    }
}
EOF

cat &gt; KiemTra.java &lt;&lt;'EOF'
import java.io.IOException;
import java.util.ArrayList;
import java.util.ConcurrentModificationException;
import java.util.LinkedList;

public class KiemTra {
    private static int fails = 0;

    private static void check(String name, String got, String want) {
        boolean ok = want.equals(got);
        if (!ok) {
            fails++;
        }
        System.out.println((ok ? "PASS " : "FAIL ") + name
                + (ok ? "" : " | got=" + got + " | want=" + want));
    }

    private static void checkBool(String name, boolean cond) {
        if (!cond) {
            fails++;
        }
        System.out.println((cond ? "PASS " : "FAIL ") + name);
    }

    private static String codeOf(Node n) {
        return (n == null || n.info == null) ? "null" : n.info.code;
    }

    public static void main(String[] args) throws IOException {
        // 1. f1: addLastValid &amp; loadFromFile
        DeviceList t1 = new DeviceList();
        t1.loadFromFile("devices.in");
        check("T1 loadFromFile valid count", String.valueOf(t1.size()), "5");
        check("T1 loadFromFile order", t1.toLine(),
                "(UNO-01,ArduinoUno,150) (ESP-02,ESP32Dev,220) (OSC-04,MiniScope,480) (LOG-06,LogicAnalyzer,310) (PWR-08,BenchSupply,350)");
        check("T1 head and tail", codeOf(t1.head) + "/" + codeOf(t1.tail), "UNO-01/PWR-08");

        DeviceList t1Empty = new DeviceList();
        t1Empty.addLastValid("TMP-01", "Temp", 100);
        t1Empty.addLastValid("OK-01", "Zero", 0);
        checkBool("T1 all invalid leaves empty", t1Empty.isEmpty() &amp;&amp; t1Empty.tail == null);

        // 2. f2: removeByCode fixes (equals + tail + single node)
        DeviceList t2 = new DeviceList();
        t2.addLastRaw(new Device(new String("UNO-01"), "A", 100));
        t2.addLastRaw(new Device(new String("OSC-04"), "B", 200));
        t2.addLastRaw(new Device(new String("CAM-08"), "C", 300));
        checkBool("T2 remove middle by value (not ==)", t2.removeByCode("OSC-04"));
        checkBool("T2 remove tail updates tail",
                t2.removeByCode("CAM-08") &amp;&amp; "UNO-01".equals(codeOf(t2.tail)));
        t2.addLastRaw(new Device("NEW-09", "D", 400));
        check("T2 addLast after tail removal", t2.toLine(), "(UNO-01,A,100) (NEW-09,D,400)");
        checkBool("T2 remove head then last -&gt; both null",
                t2.removeByCode("UNO-01") &amp;&amp; t2.removeByCode("NEW-09") &amp;&amp; t2.head == null &amp;&amp; t2.tail == null);

        // 3. f3: insertAfterCode &amp; reverseFirstK
        DeviceList t3 = new DeviceList();
        t3.loadFromFile("devices.in");
        t3.insertAfterCode("ESP-02", new Device("GPS-10", "Neo6M", 190));
        t3.insertAfterCode("PWR-08", new Device("BAT-11", "LiPoPack", 120));
        check("T3 insertAfter tail updates tail", codeOf(t3.tail), "BAT-11");
        t3.reverseFirstK(3);
        String p3 = (t3.head != null &amp;&amp; t3.head.next != null &amp;&amp; t3.head.next.next != null)
                ? codeOf(t3.head) + "-&gt;" + codeOf(t3.head.next) + "-&gt;" + codeOf(t3.head.next.next)
                : "short";
        check("T3 reverseFirstK(3) prefix", p3, "GPS-10-&gt;ESP-02-&gt;UNO-01");
        check("T3 reverseFirstK(3) keeps tail", codeOf(t3.tail), "BAT-11");
        t3.reverseFirstK(99);
        check("T3 reverseFirstK(99) updates tail to old head", codeOf(t3.tail), "GPS-10");

        // 4. f4: hasCycle &amp; rotateRight
        DeviceList cyc = new DeviceList();
        cyc.addLastRaw(new Device("C1", "X", 10));
        cyc.addLastRaw(new Device("C2", "Y", 20));
        cyc.addLastRaw(new Device("C3", "Z", 30));
        checkBool("T4 hasCycle clean is false", !DeviceList.hasCycle(cyc.head));
        cyc.tail.next = cyc.head.next;
        checkBool("T4 hasCycle loop is true", DeviceList.hasCycle(cyc.head));
        cyc.tail.next = null;
        checkBool("T4 hasCycle null is false", !DeviceList.hasCycle(null));

        DeviceList rot = new DeviceList();
        rot.addLastRaw(new Device("A-01", "X1", 100));
        rot.addLastRaw(new Device("A-02", "X2", 200));
        rot.addLastRaw(new Device("A-03", "X3", 300));
        Node origC = rot.tail;
        rot.addLastRaw(new Device("A-04", "X4", 400));
        Node origD = rot.tail;
        rot.addLastRaw(new Device("A-05", "X5", 500));
        rot.rotateRight(2);
        check("T4 rotateRight(2) head/tail", codeOf(rot.head) + "/" + codeOf(rot.tail), "A-04/A-03");
        checkBool("T4 rotateRight reuses original nodes (no new Node)", rot.head == origD &amp;&amp; rot.tail == origC);
        rot.rotateRight(7);
        check("T4 rotateRight(7) handles k &gt;= size", codeOf(rot.head) + "/" + codeOf(rot.tail), "A-02/A-01");

        // 5. f5: DoublySentinelList &amp; CircularRoster
        DoublySentinelList dl = new DoublySentinelList();
        DoublySentinelList.DNode d1 = dl.addLast(new Device("UNO-01", "A", 150));
        DoublySentinelList.DNode d2 = dl.addLast(new Device("ESP-02", "B", 220));
        DoublySentinelList.DNode d3 = dl.addLast(new Device("OSC-04", "C", 480));
        dl.moveToFront(d2);
        check("T5 doubly moveToFront forward", dl.forwardLine(), "(ESP-02,B,220) (UNO-01,A,150) (OSC-04,C,480)");
        check("T5 doubly moveToFront backward", dl.backwardLine(), "(OSC-04,C,480) (UNO-01,A,150) (ESP-02,B,220)");
        checkBool("T5 doubly moveToFront keeps same DNode &amp; size",
                d2 != null &amp;&amp; dl.header.next == d2 &amp;&amp; dl.size() == 3);
        boolean invOk = (d1 != null &amp;&amp; d3 != null);
        for (DoublySentinelList.DNode p = dl.header; invOk &amp;&amp; p != dl.trailer; p = p.next) {
            if (p.next == null || p.next.prev != p) {
                invOk = false;
            }
        }
        checkBool("T5 doubly invariant p.next.prev == p", invOk);
        Device lastRem = dl.removeLast();
        check("T5 doubly removeLast", lastRem == null ? "null" : lastRem.code, "OSC-04");

        CircularRoster cr = new CircularRoster();
        cr.addLast("An", 2);
        cr.addLast("Binh", 1);
        check("T5 circular first is tail.next", cr.first() == null ? "null" : cr.first().student, "An");
        cr.rotate();
        check("T5 circular rotate moves Binh to front", cr.first() == null ? "null" : cr.first().student, "Binh");
        CircularRoster.RNode r1 = cr.removeFirst();
        check("T5 circular removeFirst removes Binh", r1 == null ? "null" : r1.student, "Binh");
        CircularRoster.RNode r2 = cr.removeFirst();
        check("T5 circular removeFirst last -&gt; empty",
                (r2 == null ? "null" : r2.student) + "/" + cr.isEmpty(), "An/true");

        // 6. f6: JavaListBench
        LinkedList&lt;Device&gt; jl = new LinkedList&lt;Device&gt;();
        jl.add(new Device("U1", "A", 150));
        jl.add(new Device("U2", "B", 480));
        jl.add(new Device("U3", "C", 220));
        jl.add(new Device("U4", "D", 350));
        long[] stats = JavaListBench.sumFeesForEach(jl);
        check("T6 sumFeesForEach sum and steps", stats[0] + "/" + stats[1], "1200/4");
        String remRes;
        try {
            int rem = JavaListBench.removeOverFee(jl, 300);
            remRes = rem + "/" + jl.size();
        } catch (ConcurrentModificationException e) {
            remRes = "CME";
        }
        check("T6 removeOverFee iterator safe", remRes, "2/2");

        ArrayList&lt;Integer&gt; arr = new ArrayList&lt;Integer&gt;();
        arr.add(10);
        arr.add(2);
        arr.add(30);
        checkBool("T6 removeFeeValue removes value 2 not index 2",
                JavaListBench.removeFeeValue(arr, 2) &amp;&amp; arr.size() == 2 &amp;&amp; arr.get(0) == 10 &amp;&amp; arr.get(1) == 30);

        System.out.println(fails == 0 ? "ALL TESTS PASSED" : fails + " TEST(S) FAILED");
    }
}
EOF

cat &gt; Main.java &lt;&lt;'EOF'
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.ConcurrentModificationException;
import java.util.LinkedList;
import java.util.List;
import java.util.Scanner;

public class Main {
    private static void writeLines(String filename, List&lt;String&gt; lines) throws IOException {
        PrintWriter pw = new PrintWriter(
                new OutputStreamWriter(new FileOutputStream(filename), "UTF-8"));
        try {
            for (String line : lines) {
                pw.println(line);
            }
        } finally {
            pw.close();
        }
    }

    public static void f1() throws IOException {
        DeviceList list = new DeviceList();
        list.loadFromFile("devices.in");
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        out.add(list.toLine());
        String headStr = (list.head == null) ? "null" : list.head.info.code;
        String tailStr = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("head=" + headStr + " | tail=" + tailStr + " | count=" + list.size());
        writeLines("f1.txt", out);
        System.out.println("[f1] -&gt; f1.txt (" + list.size() + " devices)");
    }

    public static void f2() throws IOException {
        DeviceList list = new DeviceList();
        list.addLastRaw(new Device(new String("UNO-01"), "ArduinoUno", 150));
        list.addLastRaw(new Device(new String("OSC-04"), "MiniScope", 480));
        list.addLastRaw(new Device("CAM-08", "DepthCam", 400));

        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        out.add("before: " + list.toLine());

        boolean removedMid = list.removeByCode("OSC-04");
        out.add("remove OSC-04 -&gt; " + removedMid + " | " + list.toLine());

        boolean removedTail = list.removeByCode("CAM-08");
        String tailAfter = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("remove CAM-08 -&gt; " + removedTail + " | " + list.toLine() + " | tail=" + tailAfter);

        list.addLastRaw(new Device("NEW-09", "ThermalCam", 520));
        String tailFinal = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("after addLast NEW-09: " + list.toLine() + " | tail=" + tailFinal);

        DeviceList one = new DeviceList();
        one.addLastRaw(new Device("SOL-01", "SolderStation", 180));
        one.removeByCode("SOL-01");
        out.add("single-node deleted -&gt; headNull=" + (one.head == null) + ", tailNull=" + (one.tail == null));

        writeLines("f2.txt", out);
        System.out.println("[f2] -&gt; f2.txt");
    }

    public static void f3() throws IOException {
        DeviceList list = new DeviceList();
        list.loadFromFile("devices.in");
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        out.add("loaded: " + list.toLine());

        list.insertAfterCode("ESP-02", new Device("GPS-10", "Neo6M", 190));
        list.insertAfterCode("PWR-08", new Device("BAT-11", "LiPoPack", 120));
        String tailAfterIns = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("after insertAfterCode: " + list.toLine() + " | tail=" + tailAfterIns);

        list.reverseFirstK(3);
        String headStr = (list.head == null) ? "null" : list.head.info.code;
        String tailStr = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("after reverseFirstK(3): " + list.toLine());
        out.add("head=" + headStr + " | tail=" + tailStr);

        list.reverseFirstK(99);
        String headAll = (list.head == null) ? "null" : list.head.info.code;
        String tailAll = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("after reverseFirstK(99): " + list.toLine());
        out.add("all head=" + headAll + " | tail=" + tailAll);

        writeLines("f3.txt", out);
        System.out.println("[f3] -&gt; f3.txt");
    }

    public static void f4() throws IOException {
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();

        DeviceList clean = new DeviceList();
        clean.addLastRaw(new Device("A-01", "MeterA", 100));
        clean.addLastRaw(new Device("A-02", "MeterB", 200));
        clean.addLastRaw(new Device("A-03", "MeterC", 300));
        out.add("clean hasCycle=" + DeviceList.hasCycle(clean.head));

        // Co y tao chu trinh: tail tro nguoc ve nut thu hai
        clean.tail.next = clean.head.next;
        out.add("corrupted hasCycle=" + DeviceList.hasCycle(clean.head));
        clean.tail.next = null;

        DeviceList queue = new DeviceList();
        queue.addLastRaw(new Device("A-01", "CableKit", 120));
        queue.addLastRaw(new Device("A-02", "SensorPack", 250));
        queue.addLastRaw(new Device("A-03", "LogicPod", 310));
        queue.addLastRaw(new Device("A-04", "PowerLab", 390));
        queue.addLastRaw(new Device("A-05", "ScopePro", 480));
        out.add("before rotate: " + queue.toLine());

        queue.rotateRight(2);
        String h1 = (queue.head == null) ? "null" : queue.head.info.code;
        String t1 = (queue.tail == null) ? "null" : queue.tail.info.code;
        out.add("after rotateRight(2): " + queue.toLine() + " | head=" + h1 + " | tail=" + t1);

        queue.rotateRight(7);
        String h2 = (queue.head == null) ? "null" : queue.head.info.code;
        String t2 = (queue.tail == null) ? "null" : queue.tail.info.code;
        out.add("after rotateRight(7): " + queue.toLine() + " | head=" + h2 + " | tail=" + t2);

        writeLines("f4.txt", out);
        System.out.println("[f4] -&gt; f4.txt");
    }

    public static void f5() throws IOException {
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();

        DoublySentinelList recent = new DoublySentinelList();
        DoublySentinelList.DNode n1 = recent.addLast(new Device("UNO-01", "ArduinoUno", 150));
        DoublySentinelList.DNode n2 = recent.addLast(new Device("ESP-02", "ESP32Dev", 220));
        DoublySentinelList.DNode n3 = recent.addLast(new Device("OSC-04", "MiniScope", 480));
        recent.addFirst(new Device("LOG-06", "LogicAnalyzer", 310));
        recent.moveToFront(n2);
        Device dropped = recent.removeLast();

        out.add("doubly forward: " + recent.forwardLine());
        out.add("doubly backward: " + recent.backwardLine());
        out.add("removedLast=" + (dropped == null ? "null" : dropped.toString())
                + " | keptFirstRef=" + (n1 != null) + " | size=" + recent.size());

        CircularRoster roster = new CircularRoster();
        roster.addLast("An", 3);
        roster.addLast("Binh", 1);
        roster.addLast("Chi", 2);
        StringBuilder trace = new StringBuilder();
        int step = 0;
        while (!roster.isEmpty() &amp;&amp; step &lt; 20) {
            CircularRoster.RNode cur = roster.first();
            cur.slotsLeft--;
            step++;
            if (trace.length() &gt; 0) {
                trace.append(" -&gt; ");
            }
            trace.append(cur.student).append("(").append(cur.slotsLeft).append(")");
            if (cur.slotsLeft == 0) {
                roster.removeFirst();
            } else {
                roster.rotate();
            }
        }
        out.add("roster trace: " + (trace.length() == 0 ? "(empty)" : trace.toString()));
        out.add("roster done: isEmpty=" + roster.isEmpty() + " | steps=" + step);

        writeLines("f5.txt", out);
        System.out.println("[f5] -&gt; f5.txt");
    }

    public static void f6() throws IOException {
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();

        DeviceList demo = new DeviceList();
        LinkedList&lt;Device&gt; jdkList = new LinkedList&lt;Device&gt;();
        for (int i = 1; i &lt;= 500; i++) {
            Device d = new Device("D-" + i, "Unit" + i, (i % 5 + 1) * 100);
            demo.addLastRaw(d);
            jdkList.add(d);
        }

        long indexedHops = 0L;
        for (int i = 0; i &lt; 500; i++) {
            indexedHops += demo.hopsToIndex(i);
        }
        long[] fastStats = JavaListBench.sumFeesForEach(jdkList);
        out.add("n=500 | singlyIndexedHops=" + indexedHops
                + " | singlePassSteps=" + fastStats[1] + " | sumFees=" + fastStats[0]);

        LinkedList&lt;Device&gt; sample = new LinkedList&lt;Device&gt;();
        sample.add(new Device("UNO-01", "ArduinoUno", 150));
        sample.add(new Device("OSC-04", "MiniScope", 480));
        sample.add(new Device("ESP-02", "ESP32Dev", 220));
        sample.add(new Device("PWR-08", "BenchSupply", 350));
        try {
            int removed = JavaListBench.removeOverFee(sample, 300);
            out.add("removeOverFee(&gt;300): removed=" + removed + " | left=" + sample);
        } catch (ConcurrentModificationException e) {
            out.add("removeOverFee(&gt;300): ERROR " + e.getClass().getSimpleName());
        }

        ArrayList&lt;Integer&gt; fees = new ArrayList&lt;Integer&gt;();
        fees.add(10);
        fees.add(2);
        fees.add(30);
        fees.add(20);
        boolean ok = JavaListBench.removeFeeValue(fees, 2);
        out.add("removeFeeValue(2): removed=" + ok + " | fees=" + fees);

        writeLines("f6.txt", out);
        System.out.println("[f6] -&gt; f6.txt");
    }

    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        while (true) {
            System.out.println("=== LabFlow Ch1 PE Menu ===");
            System.out.println("1. f1 (load valid)  2. f2 (fix removeByCode)  3. f3 (insertAfter + reverseFirstK)");
            System.out.println("4. f4 (cycle + rotateRight)  5. f5 (doubly sentinel + circular)  6. f6 (Java List API)");
            System.out.println("7. Run all f1..f6  0. Exit");
            System.out.print("Choice: ");
            if (!sc.hasNextLine()) {
                break;
            }
            String raw = sc.nextLine().trim();
            if (raw.isEmpty()) {
                continue;
            }
            int choice;
            try {
                choice = Integer.parseInt(raw);
            } catch (NumberFormatException e) {
                System.out.println("Invalid choice.");
                continue;
            }
            switch (choice) {
                case 1: f1(); break;
                case 2: f2(); break;
                case 3: f3(); break;
                case 4: f4(); break;
                case 5: f5(); break;
                case 6: f6(); break;
                case 7:
                    f1(); f2(); f3(); f4(); f5(); f6();
                    break;
                case 0:
                    System.out.println("Bye.");
                    return;
                default:
                    System.out.println("Unknown option: " + choice);
                    break;
            }
        }
    }
}
EOF

cat &gt; Node.java &lt;&lt;'EOF'
public class Node {
    public Device info;
    public Node next;

    public Node(Device info, Node next) {
        this.info = info;
        this.next = next;
    }
}
EOF

cat &gt; devices.in &lt;&lt;'EOF'
UNO-01 ArduinoUno 150
TMP-99 TestCable 50
ESP-02 ESP32Dev 220
RPI-03 RasPi4 0
OSC-04 MiniScope 480
SEN-05 DHT22Kit -10
LOG-06 LogicAnalyzer 310
TMP-07 DummyProbe 90
PWR-08 BenchSupply 350
EOF</code></pre>



<p><strong>Input file <code>devices.in</code></strong> (do not rename it to <code>.txt</code>; keep it beside your <code>.java</code> files):</p>
<pre><code class="language-text">UNO-01 ArduinoUno 150
TMP-99 TestCable 50
ESP-02 ESP32Dev 220
RPI-03 RasPi4 0
OSC-04 MiniScope 480
SEN-05 DHT22Kit -10
LOG-06 LogicAnalyzer 310
TMP-07 DummyProbe 90
PWR-08 BenchSupply 350</code></pre>

<p><strong>Starter core files (<code>Device.java</code>, <code>Node.java</code>, and <code>DeviceList.java</code>):</strong></p>
<pre><code class="language-java">// --- Device.java ---
public class Device {
    public String code;
    public String name;
    public int fee;

    public Device(String code, String name, int fee) {
        this.code = code;
        this.name = name;
        this.fee = fee;
    }

    @Override
    public String toString() {
        return "(" + code + "," + name + "," + fee + ")";
    }
}

// --- Node.java ---
public class Node {
    public Device info;
    public Node next;

    public Node(Device info, Node next) {
        this.info = info;
        this.next = next;
    }
}

// --- DeviceList.java (starter with TODOs and intentional bugs in removeByCode) ---
import java.io.BufferedReader;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStreamReader;

public class DeviceList {
    public Node head;
    public Node tail;

    public boolean isEmpty() { return head == null; }
    public void clear() { head = null; tail = null; }

    public int size() {
        int n = 0;
        for (Node p = head; p != null; p = p.next) n++;
        return n;
    }

    public String toLine() {
        if (isEmpty()) return "(empty)";
        StringBuilder sb = new StringBuilder();
        for (Node p = head; p != null; p = p.next) {
            if (sb.length() &gt; 0) sb.append(' ');
            sb.append(p.info.toString());
        }
        return sb.toString();
    }

    public void loadFromFile(String path) throws IOException {
        clear();
        BufferedReader br = new BufferedReader(
                new InputStreamReader(new FileInputStream(path), "UTF-8"));
        try {
            String line;
            while ((line = br.readLine()) != null) {
                line = line.trim();
                if (line.isEmpty()) continue;
                String[] parts = line.split("&#92;&#92;s+");
                if (parts.length &lt; 3) continue;
                addLastValid(parts[0], parts[1], Integer.parseInt(parts[2]));
            }
        } finally {
            br.close();
        }
    }

    public void addLastRaw(Device d) {
        Node q = new Node(d, null);
        if (isEmpty()) { head = tail = q; }
        else { tail.next = q; tail = q; }
    }

    // Task 1: append only when fee &gt; 0 and code does NOT start with "TMP"
    public void addLastValid(String code, String name, int fee) {
        // TODO
    }

    // Task 2 (INTENTIONALLY BUGGY): fix both silent bugs
    public boolean removeByCode(String code) {
        if (isEmpty() || code == null) return false;
        if (head.info.code == code) {
            head = head.next;
            return true;
        }
        Node prev = head;
        Node cur = head.next;
        while (cur != null) {
            if (cur.info.code == code) {
                prev.next = cur.next;
                return true;
            }
            prev = cur;
            cur = cur.next;
        }
        return false;
    }

    // Task 3a: insert x right after targetCode (or at tail if not found)
    public void insertAfterCode(String targetCode, Device x) {
        // TODO
    }

    // Task 3b: reverse the first k nodes in place, O(min(k, n)) time, O(1) space
    public void reverseFirstK(int k) {
        // TODO
    }

    // Task 4a: Floyd's tortoise-and-hare cycle detection
    public static boolean hasCycle(Node start) {
        // TODO
        return false;
    }

    // Task 4b: rotate list right by k slots in place, O(n) time, O(1) space (reuse original nodes)
    public void rotateRight(int k) {
        // TODO
    }

    public int hopsToIndex(int index) {
        int hops = 0;
        Node p = head;
        while (p != null &amp;&amp; hops &lt; index) { p = p.next; hops++; }
        return hops;
    }
}</code></pre>

<p><strong>Starter files for Task 5 and Task 6 (<code>DoublySentinelList.java</code>, <code>CircularRoster.java</code>, <code>JavaListBench.java</code>):</strong></p>
<pre><code class="language-java">// --- DoublySentinelList.java ---
public class DoublySentinelList {
    public static class DNode {
        public Device info;
        public DNode prev, next;
        public DNode(Device info, DNode prev, DNode next) {
            this.info = info; this.prev = prev; this.next = next;
        }
    }
    public final DNode header;
    public final DNode trailer;
    private int size;

    public DoublySentinelList() {
        header = new DNode(null, null, null);
        trailer = new DNode(null, header, null);
        header.next = trailer;
        size = 0;
    }
    public int size() { return size; }
    public boolean isEmpty() { return size == 0; }
    public DNode addBetween(Device x, DNode p, DNode s) { /* TODO */ return null; }
    public DNode addFirst(Device x) { return addBetween(x, header, header.next); }
    public DNode addLast(Device x) { return addBetween(x, trailer.prev, trailer); }
    public Device remove(DNode n) { /* TODO */ return null; }
    public Device removeLast() { return isEmpty() ? null : remove(trailer.prev); }
    public void moveToFront(DNode n) { /* TODO: rewire in place, keep size, do NOT call remove()+addBetween() */ }
    public String forwardLine() {
        if (isEmpty()) return "(empty)";
        StringBuilder sb = new StringBuilder();
        for (DNode p = header.next; p != trailer; p = p.next) {
            if (sb.length() &gt; 0) sb.append(' ');
            sb.append(p.info.toString());
        }
        return sb.toString();
    }
    public String backwardLine() {
        if (isEmpty()) return "(empty)";
        StringBuilder sb = new StringBuilder();
        for (DNode p = trailer.prev; p != header; p = p.prev) {
            if (sb.length() &gt; 0) sb.append(' ');
            sb.append(p.info.toString());
        }
        return sb.toString();
    }
}

// --- CircularRoster.java (addLast provided; rotate is TODO; removeFirst is INTENTIONALLY BUGGY) ---
public class CircularRoster {
    public static class RNode {
        public String student;
        public int slotsLeft;
        public RNode next;
        public RNode(String student, int slotsLeft) {
            this.student = student; this.slotsLeft = slotsLeft;
        }
    }
    public RNode tail;
    private int size;

    public boolean isEmpty() { return tail == null; }
    public int size() { return size; }

    public void addLast(String student, int slotsLeft) {
        RNode q = new RNode(student, slotsLeft);
        if (tail == null) {
            q.next = q;
            tail = q;
        } else {
            q.next = tail.next;
            tail.next = q;
            tail = q;
        }
        size++;
    }

    public RNode first() { return isEmpty() ? null : tail.next; }
    public void rotate() { /* TODO: O(1) advance tail = tail.next */ }

    // Task 5b (INTENTIONALLY BUGGY): fails on 1-node ring (head == tail) -&gt; infinite loop
    public RNode removeFirst() {
        if (tail == null) return null;
        RNode head = tail.next;
        tail.next = head.next;
        size--;
        return head;
    }
}

// --- JavaListBench.java ---
import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedList;
import java.util.List;

public class JavaListBench {
    // Task 6a: traverse once with for-each (Iterator), return {sumFees, steps} in O(n)
    public static long[] sumFeesForEach(List&lt;Device&gt; list) {
        // TODO: accumulate d.fee into sum and increment steps++ for each element
        return new long[] { 0L, 0L };
    }

    // INTENTIONALLY BUGGY: throws ConcurrentModificationException
    public static int removeOverFee(LinkedList&lt;Device&gt; list, int maxFee) {
        int removed = 0;
        for (Device d : list) {
            if (d.fee &gt; maxFee) {
                list.remove(d);
                removed++;
            }
        }
        return removed;
    }

    public static boolean removeFeeValue(ArrayList&lt;Integer&gt; fees, int feeValue) {
        // TODO: remove value feeValue, not index feeValue
        return false;
    }
}</code></pre>

<p><strong>Starter runner <code>Main.java</code></strong> (do not change the file names or output format — automated grading matches every line):</p>
<pre><code class="language-java">import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.ConcurrentModificationException;
import java.util.LinkedList;
import java.util.List;
import java.util.Scanner;

public class Main {
    private static void writeLines(String filename, List&lt;String&gt; lines) throws IOException {
        PrintWriter pw = new PrintWriter(
                new OutputStreamWriter(new FileOutputStream(filename), "UTF-8"));
        try {
            for (String line : lines) pw.println(line);
        } finally {
            pw.close();
        }
    }

    public static void f1() throws IOException {
        DeviceList list = new DeviceList();
        list.loadFromFile("devices.in");
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        out.add(list.toLine());
        String headStr = (list.head == null) ? "null" : list.head.info.code;
        String tailStr = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("head=" + headStr + " | tail=" + tailStr + " | count=" + list.size());
        writeLines("f1.txt", out);
        System.out.println("[f1] -&gt; f1.txt (" + list.size() + " devices)");
    }

    public static void f2() throws IOException {
        DeviceList list = new DeviceList();
        list.addLastRaw(new Device(new String("UNO-01"), "ArduinoUno", 150));
        list.addLastRaw(new Device(new String("OSC-04"), "MiniScope", 480));
        list.addLastRaw(new Device("CAM-08", "DepthCam", 400));
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        out.add("before: " + list.toLine());
        boolean removedMid = list.removeByCode("OSC-04");
        out.add("remove OSC-04 -&gt; " + removedMid + " | " + list.toLine());
        boolean removedTail = list.removeByCode("CAM-08");
        String tailAfter = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("remove CAM-08 -&gt; " + removedTail + " | " + list.toLine() + " | tail=" + tailAfter);
        list.addLastRaw(new Device("NEW-09", "ThermalCam", 520));
        String tailFinal = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("after addLast NEW-09: " + list.toLine() + " | tail=" + tailFinal);
        DeviceList one = new DeviceList();
        one.addLastRaw(new Device("SOL-01", "SolderStation", 180));
        one.removeByCode("SOL-01");
        out.add("single-node deleted -&gt; headNull=" + (one.head == null) + ", tailNull=" + (one.tail == null));
        writeLines("f2.txt", out);
        System.out.println("[f2] -&gt; f2.txt");
    }

    public static void f3() throws IOException {
        DeviceList list = new DeviceList();
        list.loadFromFile("devices.in");
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        out.add("loaded: " + list.toLine());
        list.insertAfterCode("ESP-02", new Device("GPS-10", "Neo6M", 190));
        list.insertAfterCode("PWR-08", new Device("BAT-11", "LiPoPack", 120));
        String tailAfterIns = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("after insertAfterCode: " + list.toLine() + " | tail=" + tailAfterIns);
        list.reverseFirstK(3);
        String headStr = (list.head == null) ? "null" : list.head.info.code;
        String tailStr = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("after reverseFirstK(3): " + list.toLine());
        out.add("head=" + headStr + " | tail=" + tailStr);
        list.reverseFirstK(99);
        String headAll = (list.head == null) ? "null" : list.head.info.code;
        String tailAll = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("after reverseFirstK(99): " + list.toLine());
        out.add("all head=" + headAll + " | tail=" + tailAll);
        writeLines("f3.txt", out);
        System.out.println("[f3] -&gt; f3.txt");
    }

    public static void f4() throws IOException {
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        DeviceList clean = new DeviceList();
        clean.addLastRaw(new Device("A-01", "MeterA", 100));
        clean.addLastRaw(new Device("A-02", "MeterB", 200));
        clean.addLastRaw(new Device("A-03", "MeterC", 300));
        out.add("clean hasCycle=" + DeviceList.hasCycle(clean.head));
        clean.tail.next = clean.head.next;
        out.add("corrupted hasCycle=" + DeviceList.hasCycle(clean.head));
        clean.tail.next = null;
        DeviceList queue = new DeviceList();
        queue.addLastRaw(new Device("A-01", "CableKit", 120));
        queue.addLastRaw(new Device("A-02", "SensorPack", 250));
        queue.addLastRaw(new Device("A-03", "LogicPod", 310));
        queue.addLastRaw(new Device("A-04", "PowerLab", 390));
        queue.addLastRaw(new Device("A-05", "ScopePro", 480));
        out.add("before rotate: " + queue.toLine());
        queue.rotateRight(2);
        String h1 = (queue.head == null) ? "null" : queue.head.info.code;
        String t1 = (queue.tail == null) ? "null" : queue.tail.info.code;
        out.add("after rotateRight(2): " + queue.toLine() + " | head=" + h1 + " | tail=" + t1);
        queue.rotateRight(7);
        String h2 = (queue.head == null) ? "null" : queue.head.info.code;
        String t2 = (queue.tail == null) ? "null" : queue.tail.info.code;
        out.add("after rotateRight(7): " + queue.toLine() + " | head=" + h2 + " | tail=" + t2);
        writeLines("f4.txt", out);
        System.out.println("[f4] -&gt; f4.txt");
    }

    public static void f5() throws IOException {
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        DoublySentinelList recent = new DoublySentinelList();
        DoublySentinelList.DNode n1 = recent.addLast(new Device("UNO-01", "ArduinoUno", 150));
        DoublySentinelList.DNode n2 = recent.addLast(new Device("ESP-02", "ESP32Dev", 220));
        DoublySentinelList.DNode n3 = recent.addLast(new Device("OSC-04", "MiniScope", 480));
        recent.addFirst(new Device("LOG-06", "LogicAnalyzer", 310));
        recent.moveToFront(n2);
        Device dropped = recent.removeLast();
        out.add("doubly forward: " + recent.forwardLine());
        out.add("doubly backward: " + recent.backwardLine());
        out.add("removedLast=" + (dropped == null ? "null" : dropped.toString())
                + " | keptFirstRef=" + (n1 != null) + " | size=" + recent.size());
        CircularRoster roster = new CircularRoster();
        roster.addLast("An", 3);
        roster.addLast("Binh", 1);
        roster.addLast("Chi", 2);
        StringBuilder trace = new StringBuilder();
        int step = 0;
        while (!roster.isEmpty() &amp;&amp; step &lt; 20) {
            CircularRoster.RNode cur = roster.first();
            cur.slotsLeft--;
            step++;
            if (trace.length() &gt; 0) trace.append(" -&gt; ");
            trace.append(cur.student).append("(").append(cur.slotsLeft).append(")");
            if (cur.slotsLeft == 0) roster.removeFirst();
            else roster.rotate();
        }
        out.add("roster trace: " + (trace.length() == 0 ? "(empty)" : trace.toString()));
        out.add("roster done: isEmpty=" + roster.isEmpty() + " | steps=" + step);
        writeLines("f5.txt", out);
        System.out.println("[f5] -&gt; f5.txt");
    }

    public static void f6() throws IOException {
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        DeviceList demo = new DeviceList();
        LinkedList&lt;Device&gt; jdkList = new LinkedList&lt;Device&gt;();
        for (int i = 1; i &lt;= 500; i++) {
            Device d = new Device("D-" + i, "Unit" + i, (i % 5 + 1) * 100);
            demo.addLastRaw(d);
            jdkList.add(d);
        }
        long indexedHops = 0L;
        for (int i = 0; i &lt; 500; i++) indexedHops += demo.hopsToIndex(i);
        long[] fastStats = JavaListBench.sumFeesForEach(jdkList);
        out.add("n=500 | singlyIndexedHops=" + indexedHops
                + " | singlePassSteps=" + fastStats[1] + " | sumFees=" + fastStats[0]);
        LinkedList&lt;Device&gt; sample = new LinkedList&lt;Device&gt;();
        sample.add(new Device("UNO-01", "ArduinoUno", 150));
        sample.add(new Device("OSC-04", "MiniScope", 480));
        sample.add(new Device("ESP-02", "ESP32Dev", 220));
        sample.add(new Device("PWR-08", "BenchSupply", 350));
        try {
            int removed = JavaListBench.removeOverFee(sample, 300);
            out.add("removeOverFee(&gt;300): removed=" + removed + " | left=" + sample);
        } catch (ConcurrentModificationException e) {
            out.add("removeOverFee(&gt;300): ERROR " + e.getClass().getSimpleName());
        }
        ArrayList&lt;Integer&gt; fees = new ArrayList&lt;Integer&gt;();
        fees.add(10); fees.add(2); fees.add(30); fees.add(20);
        boolean ok = JavaListBench.removeFeeValue(fees, 2);
        out.add("removeFeeValue(2): removed=" + ok + " | fees=" + fees);
        writeLines("f6.txt", out);
        System.out.println("[f6] -&gt; f6.txt");
    }

    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        while (true) {
            System.out.println("=== LabFlow Ch1 PE Menu ===");
            System.out.println("1. f1 (load valid)  2. f2 (fix removeByCode)  3. f3 (insertAfter + reverseFirstK)");
            System.out.println("4. f4 (cycle + rotateRight)  5. f5 (doubly sentinel + circular)  6. f6 (Java List API)");
            System.out.println("7. Run all f1..f6  0. Exit");
            System.out.print("Choice: ");
            if (!sc.hasNextLine()) break;
            String raw = sc.nextLine().trim();
            if (raw.isEmpty()) continue;
            int choice;
            try { choice = Integer.parseInt(raw); }
            catch (NumberFormatException e) { System.out.println("Invalid choice."); continue; }
            switch (choice) {
                case 1: f1(); break;
                case 2: f2(); break;
                case 3: f3(); break;
                case 4: f4(); break;
                case 5: f5(); break;
                case 6: f6(); break;
                case 7: f1(); f2(); f3(); f4(); f5(); f6(); break;
                case 0: System.out.println("Bye."); return;
                default: System.out.println("Unknown option: " + choice); break;
            }
        }
    }
}</code></pre>

<p><strong>Starter automated self-check suite <code>KiemTra.java</code></strong> (save beside your files from the start — run <code>java KiemTra</code> after any task to check progress without opening the reference solution):</p>
<pre><code class="language-java">import java.io.IOException;
import java.util.ArrayList;
import java.util.ConcurrentModificationException;
import java.util.LinkedList;

public class KiemTra {
    private static int fails = 0;

    private static void check(String name, String got, String want) {
        boolean ok = want.equals(got);
        if (!ok) fails++;
        System.out.println((ok ? "PASS " : "FAIL ") + name
                + (ok ? "" : " | got=" + got + " | want=" + want));
    }

    private static void checkBool(String name, boolean cond) {
        if (!cond) fails++;
        System.out.println((cond ? "PASS " : "FAIL ") + name);
    }

    private static String codeOf(Node n) {
        return (n == null || n.info == null) ? "null" : n.info.code;
    }

    public static void main(String[] args) throws IOException {
        // 1. f1: addLastValid &amp; loadFromFile
        DeviceList t1 = new DeviceList();
        t1.loadFromFile("devices.in");
        check("T1 loadFromFile valid count", String.valueOf(t1.size()), "5");
        check("T1 loadFromFile order", t1.toLine(),
                "(UNO-01,ArduinoUno,150) (ESP-02,ESP32Dev,220) (OSC-04,MiniScope,480) (LOG-06,LogicAnalyzer,310) (PWR-08,BenchSupply,350)");
        check("T1 head and tail", codeOf(t1.head) + "/" + codeOf(t1.tail), "UNO-01/PWR-08");
        DeviceList t1Empty = new DeviceList();
        t1Empty.addLastValid("TMP-01", "Temp", 100);
        t1Empty.addLastValid("OK-01", "Zero", 0);
        checkBool("T1 all invalid leaves empty", t1Empty.isEmpty() &amp;&amp; t1Empty.tail == null);

        // 2. f2: removeByCode fixes
        DeviceList t2 = new DeviceList();
        t2.addLastRaw(new Device(new String("UNO-01"), "A", 100));
        t2.addLastRaw(new Device(new String("OSC-04"), "B", 200));
        t2.addLastRaw(new Device(new String("CAM-08"), "C", 300));
        checkBool("T2 remove middle by value (not ==)", t2.removeByCode("OSC-04"));
        checkBool("T2 remove tail updates tail", t2.removeByCode("CAM-08") &amp;&amp; "UNO-01".equals(codeOf(t2.tail)));
        t2.addLastRaw(new Device("NEW-09", "D", 400));
        check("T2 addLast after tail removal", t2.toLine(), "(UNO-01,A,100) (NEW-09,D,400)");
        checkBool("T2 remove head then last -&gt; both null",
                t2.removeByCode("UNO-01") &amp;&amp; t2.removeByCode("NEW-09") &amp;&amp; t2.head == null &amp;&amp; t2.tail == null);

        // 3. f3: insertAfterCode &amp; reverseFirstK
        DeviceList t3 = new DeviceList();
        t3.loadFromFile("devices.in");
        t3.insertAfterCode("ESP-02", new Device("GPS-10", "Neo6M", 190));
        t3.insertAfterCode("PWR-08", new Device("BAT-11", "LiPoPack", 120));
        check("T3 insertAfter tail updates tail", codeOf(t3.tail), "BAT-11");
        t3.reverseFirstK(3);
        String p3 = (t3.head != null &amp;&amp; t3.head.next != null &amp;&amp; t3.head.next.next != null)
                ? codeOf(t3.head) + "-&gt;" + codeOf(t3.head.next) + "-&gt;" + codeOf(t3.head.next.next) : "short";
        check("T3 reverseFirstK(3) prefix", p3, "GPS-10-&gt;ESP-02-&gt;UNO-01");
        check("T3 reverseFirstK(3) keeps tail", codeOf(t3.tail), "BAT-11");
        t3.reverseFirstK(99);
        check("T3 reverseFirstK(99) updates tail to old head", codeOf(t3.tail), "GPS-10");

        // 4. f4: hasCycle &amp; rotateRight
        DeviceList cyc = new DeviceList();
        cyc.addLastRaw(new Device("C1", "X", 10));
        cyc.addLastRaw(new Device("C2", "Y", 20));
        cyc.addLastRaw(new Device("C3", "Z", 30));
        checkBool("T4 hasCycle clean is false", !DeviceList.hasCycle(cyc.head));
        cyc.tail.next = cyc.head.next;
        checkBool("T4 hasCycle loop is true", DeviceList.hasCycle(cyc.head));
        cyc.tail.next = null;
        checkBool("T4 hasCycle null is false", !DeviceList.hasCycle(null));
        DeviceList rot = new DeviceList();
        rot.addLastRaw(new Device("A-01", "X1", 100));
        rot.addLastRaw(new Device("A-02", "X2", 200));
        rot.addLastRaw(new Device("A-03", "X3", 300));
        Node origC = rot.tail;
        rot.addLastRaw(new Device("A-04", "X4", 400));
        Node origD = rot.tail;
        rot.addLastRaw(new Device("A-05", "X5", 500));
        rot.rotateRight(2);
        check("T4 rotateRight(2) head/tail", codeOf(rot.head) + "/" + codeOf(rot.tail), "A-04/A-03");
        checkBool("T4 rotateRight reuses original nodes (no new Node)", rot.head == origD &amp;&amp; rot.tail == origC);
        rot.rotateRight(7);
        check("T4 rotateRight(7) handles k &gt;= size", codeOf(rot.head) + "/" + codeOf(rot.tail), "A-02/A-01");

        // 5. f5: DoublySentinelList &amp; CircularRoster
        DoublySentinelList dl = new DoublySentinelList();
        DoublySentinelList.DNode d1 = dl.addLast(new Device("UNO-01", "A", 150));
        DoublySentinelList.DNode d2 = dl.addLast(new Device("ESP-02", "B", 220));
        DoublySentinelList.DNode d3 = dl.addLast(new Device("OSC-04", "C", 480));
        dl.moveToFront(d2);
        check("T5 doubly moveToFront forward", dl.forwardLine(), "(ESP-02,B,220) (UNO-01,A,150) (OSC-04,C,480)");
        check("T5 doubly moveToFront backward", dl.backwardLine(), "(OSC-04,C,480) (UNO-01,A,150) (ESP-02,B,220)");
        checkBool("T5 doubly moveToFront keeps same DNode &amp; size", d2 != null &amp;&amp; dl.header.next == d2 &amp;&amp; dl.size() == 3);
        boolean invOk = (d1 != null &amp;&amp; d3 != null);
        for (DoublySentinelList.DNode p = dl.header; invOk &amp;&amp; p != dl.trailer; p = p.next) {
            if (p.next == null || p.next.prev != p) invOk = false;
        }
        checkBool("T5 doubly invariant p.next.prev == p", invOk);
        Device lastRem = dl.removeLast();
        check("T5 doubly removeLast", lastRem == null ? "null" : lastRem.code, "OSC-04");
        CircularRoster cr = new CircularRoster();
        cr.addLast("An", 2);
        cr.addLast("Binh", 1);
        check("T5 circular first is tail.next", cr.first() == null ? "null" : cr.first().student, "An");
        cr.rotate();
        check("T5 circular rotate moves Binh to front", cr.first() == null ? "null" : cr.first().student, "Binh");
        CircularRoster.RNode r1 = cr.removeFirst();
        check("T5 circular removeFirst removes Binh", r1 == null ? "null" : r1.student, "Binh");
        CircularRoster.RNode r2 = cr.removeFirst();
        check("T5 circular removeFirst last -&gt; empty",
                (r2 == null ? "null" : r2.student) + "/" + cr.isEmpty(), "An/true");

        // 6. f6: JavaListBench
        LinkedList&lt;Device&gt; jl = new LinkedList&lt;Device&gt;();
        jl.add(new Device("U1", "A", 150));
        jl.add(new Device("U2", "B", 480));
        jl.add(new Device("U3", "C", 220));
        jl.add(new Device("U4", "D", 350));
        long[] stats = JavaListBench.sumFeesForEach(jl);
        check("T6 sumFeesForEach sum and steps", stats[0] + "/" + stats[1], "1200/4");
        String remRes;
        try {
            int rem = JavaListBench.removeOverFee(jl, 300);
            remRes = rem + "/" + jl.size();
        } catch (ConcurrentModificationException e) {
            remRes = "CME";
        }
        check("T6 removeOverFee iterator safe", remRes, "2/2");
        ArrayList&lt;Integer&gt; arr = new ArrayList&lt;Integer&gt;();
        arr.add(10); arr.add(2); arr.add(30);
        checkBool("T6 removeFeeValue removes value 2 not index 2",
                JavaListBench.removeFeeValue(arr, 2) &amp;&amp; arr.size() == 2 &amp;&amp; arr.get(0) == 10 &amp;&amp; arr.get(1) == 30);

        System.out.println(fails == 0 ? "ALL TESTS PASSED" : fails + " TEST(S) FAILED");
    }
}</code></pre>

<p><strong>Verify that the starter compiles and runs</strong> before you edit anything. Feed these two lines to <code>java Main</code> (typed at the keyboard or piped via <code>printf "7&#92;n0&#92;n" | java Main</code>):</p>
<pre><code class="language-text">7
0</code></pre>
<p>When input is piped, the typed digits do not echo in stdout — you will see the starter run finish cleanly with <code>0 devices</code> loaded:</p>
<div class="out">=== LabFlow Ch1 PE Menu ===
1. f1 (load valid)  2. f2 (fix removeByCode)  3. f3 (insertAfter + reverseFirstK)
4. f4 (cycle + rotateRight)  5. f5 (doubly sentinel + circular)  6. f6 (Java List API)
7. Run all f1..f6  0. Exit
Choice: [f1] -&gt; f1.txt (0 devices)
[f2] -&gt; f2.txt
[f3] -&gt; f3.txt
[f4] -&gt; f4.txt
[f5] -&gt; f5.txt
[f6] -&gt; f6.txt
=== LabFlow Ch1 PE Menu ===
1. f1 (load valid)  2. f2 (fix removeByCode)  3. f3 (insertAfter + reverseFirstK)
4. f4 (cycle + rotateRight)  5. f5 (doubly sentinel + circular)  6. f6 (Java List API)
7. Run all f1..f6  0. Exit
Choice: Bye.</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Filter-load valid LabFlow devices into the tail (<code>f1</code>)</h4>
<p><strong>Why this step:</strong> In almost every CSD201 PE, question <code>f1</code> tests whether you can append nodes to a singly linked list in <code>O(1)</code> while enforcing a validation rule and keeping <code>head</code> and <code>tail</code> consistent (review <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-slide-csd4-1">1.A Slides 8–10</a>, <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-mang">1.1 Arrays</a>, and <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-linked-list">1.2 Linked Lists</a>). Unlike inserting at the front of a fixed array (which shifts <code>O(n)</code> elements), appending with <code>tail</code> performs only constant pointer writes.</p>
<p><strong>What to do:</strong> Implement <code>addLastValid(String code, String name, int fee)</code> in <code>DeviceList.java</code>. Ignore any record where <code>code == null</code>, <code>fee &lt;= 0</code>, or <code>code.startsWith("TMP")</code> (temporary internal cables/probes do not belong in the main inventory). Otherwise append a new <code>Node</code> in <code>O(1)</code>.</p>
<pre><code class="language-java">public void addLastValid(String code, String name, int fee) {
    // 1. Guard: return early on null code, fee &lt;= 0, or "TMP" prefix
    // 2. Create Node q = new Node(new Device(code, name, fee), null)
    // 3. Handle empty list (head = tail = q) vs non-empty (tail.next = q; tail = q)
}</code></pre>
<p>Run <code>javac *.java</code> then <code>java Main</code>, enter <code>1</code> then <code>0</code>, and inspect <code>f1.txt</code>:</p>
<div class="out">(UNO-01,ArduinoUno,150) (ESP-02,ESP32Dev,220) (OSC-04,MiniScope,480) (LOG-06,LogicAnalyzer,310) (PWR-08,BenchSupply,350)
head=UNO-01 | tail=PWR-08 | count=5</div>
<p><strong>Done when:</strong> <code>f1.txt</code> contains exactly the 5 valid devices in file order, <code>TMP-99</code>/<code>TMP-07</code> and non-positive fees (<code>RPI-03</code>, <code>SEN-05</code>) are excluded, and <code>head=UNO-01 | tail=PWR-08 | count=5</code>.</p>

<h4>Task 2 — Debug the incident: fix two silent bugs in <code>removeByCode</code> (<code>f2</code>)</h4>
<p><strong>Why this step:</strong> Debugging broken pointer code is the #1 skill both in the PE room and on the job (review <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-slide-csd4-1">1.A Slide 12</a> and <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-linked-list">1.2 Linked Lists</a>). Before editing <code>DeviceList.java</code>, run <code>java Main</code>, enter <code>2</code> then <code>0</code> (so <code>f2.txt</code> reflects the unmodified starter code), and open <code>f2.txt</code>:</p>
<div class="out">before: (UNO-01,ArduinoUno,150) (OSC-04,MiniScope,480) (CAM-08,DepthCam,400)
remove OSC-04 -&gt; false | (UNO-01,ArduinoUno,150) (OSC-04,MiniScope,480) (CAM-08,DepthCam,400)
remove CAM-08 -&gt; true | (UNO-01,ArduinoUno,150) (OSC-04,MiniScope,480) | tail=CAM-08
after addLast NEW-09: (UNO-01,ArduinoUno,150) (OSC-04,MiniScope,480) | tail=NEW-09
single-node deleted -&gt; headNull=true, tailNull=false</div>
<p>Read every line of that incident log carefully! Three failures are hiding in plain sight:</p>
<ol>
<li><code>remove OSC-04 -&gt; false</code> even though <code>OSC-04</code> is right there! Why? Because <code>Main</code> constructed <code>new String("OSC-04")</code> (just like strings read from a file or database), and the buggy code compared references with <code>==</code> instead of <code>.equals(...)</code>.</li>
<li><code>remove CAM-08 -&gt; true ... | tail=CAM-08</code>: <code>CAM-08</code> was unlinked from <code>prev.next</code>, yet <code>tail</code> still pointed to the deleted node! So when <code>addLastRaw("NEW-09")</code> ran next, <code>NEW-09</code> attached to the ghost node <code>CAM-08</code> and <strong>vanished</strong> from the list starting at <code>head</code>!</li>
<li><code>single-node deleted -&gt; headNull=true, tailNull=false</code>: deleting the sole node moved <code>head</code> to <code>null</code> but left <code>tail</code> pointing at the deleted node.</li>
</ol>
<p><strong>What to do:</strong> Fix <code>removeByCode(String code)</code> in <code>DeviceList.java</code> so it compares codes using <code>code.equals(...)</code>, sets <code>tail = null</code> when deleting the head makes the list empty, and sets <code>tail = prev</code> when deleting the last node. Recompile, run option <code>2</code>, and check <code>f2.txt</code>:</p>
<div class="out">before: (UNO-01,ArduinoUno,150) (OSC-04,MiniScope,480) (CAM-08,DepthCam,400)
remove OSC-04 -&gt; true | (UNO-01,ArduinoUno,150) (CAM-08,DepthCam,400)
remove CAM-08 -&gt; true | (UNO-01,ArduinoUno,150) | tail=UNO-01
after addLast NEW-09: (UNO-01,ArduinoUno,150) (NEW-09,ThermalCam,520) | tail=NEW-09
single-node deleted -&gt; headNull=true, tailNull=true</div>
<p><strong>Done when:</strong> <code>OSC-04</code> is removed (<code>true</code>), deleting <code>CAM-08</code> pulls <code>tail</code> back to <code>UNO-01</code>, adding <code>NEW-09</code> immediately appears in the list, deleting a 1-node list yields <code>headNull=true, tailNull=true</code>, and all 4 checks in <code>KiemTra</code> T2 pass.</p>

<h4>Task 3 — Insert after a target code and reverse the first <code>k</code> nodes in place (<code>f3</code>)</h4>
<p><strong>Why this step:</strong> PE questions frequently combine a targeted insertion with an in-place partial list transformation — testing both pointer rewiring and whether you preserve <code>head</code>/<code>tail</code> (review <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-linked-list">1.2 Linked Lists</a> and <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-luyen-tap-list">1.5 Problem 1: In-place reverse</a>). Note that <code>reverseFirstK</code> reviews and extends the full-list reversal from Lessons 1.5 and 1.6 to a partial prefix of length <code>k</code>, adding suffix reconnection (<code>oldFirst.next = cur</code>) and a conditional <code>tail</code> update when <code>k &gt;= size</code>.</p>
<p><strong>What to do:</strong> Implement two methods in <code>DeviceList.java</code>:</p>
<ol>
<li><code>insertAfterCode(String targetCode, Device x)</code> — find the first node whose code equals <code>targetCode</code> and insert <code>x</code> immediately after it (updating <code>tail</code> if that node was <code>tail</code>). If the list is empty or <code>targetCode</code> is not found, append <code>x</code> at the end. Complexity: <code>O(n)</code>.</li>
<li><code>reverseFirstK(int k)</code> — reverse only the first <code>k</code> nodes in place using three pointers (<code>prev</code>, <code>cur</code>, <code>nxt</code>) in <code>O(min(k, n))</code> time and <code>O(1)</code> extra space. Remember the original <code>head</code> (<code>oldFirst</code>): at each step, save <code>nxt = cur.next</code> before flipping <code>cur.next = prev</code>; after the loop, point <code>oldFirst.next</code> to the unreversed suffix <code>cur</code>, and if <code>cur == null</code> (every node was reversed because <code>k &gt;= size</code>), set <code>tail = oldFirst</code>. (If stuck on the pointer steps, check the 3-node hand trace table in Hint 2.)</li>
</ol>
<pre><code class="language-java">public void insertAfterCode(String targetCode, Device x) {
    // Walk p from head; if p.info.code.equals(targetCode), link q after p and check p == tail
}

public void reverseFirstK(int k) {
    // Guard: head == null || head.next == null || k &lt;= 1
    // Save oldFirst = head; reverse at most k links with prev/cur/nxt
    // Set head = prev; oldFirst.next = cur; if (cur == null) tail = oldFirst;
}</code></pre>
<p>Compile, run option <code>3</code>, and verify <code>f3.txt</code> (notice it tests both <code>k = 3</code> and <code>k = 99 &gt;= size</code>):</p>
<div class="out">loaded: (UNO-01,ArduinoUno,150) (ESP-02,ESP32Dev,220) (OSC-04,MiniScope,480) (LOG-06,LogicAnalyzer,310) (PWR-08,BenchSupply,350)
after insertAfterCode: (UNO-01,ArduinoUno,150) (ESP-02,ESP32Dev,220) (GPS-10,Neo6M,190) (OSC-04,MiniScope,480) (LOG-06,LogicAnalyzer,310) (PWR-08,BenchSupply,350) (BAT-11,LiPoPack,120) | tail=BAT-11
after reverseFirstK(3): (GPS-10,Neo6M,190) (ESP-02,ESP32Dev,220) (UNO-01,ArduinoUno,150) (OSC-04,MiniScope,480) (LOG-06,LogicAnalyzer,310) (PWR-08,BenchSupply,350) (BAT-11,LiPoPack,120)
head=GPS-10 | tail=BAT-11
after reverseFirstK(99): (BAT-11,LiPoPack,120) (PWR-08,BenchSupply,350) (LOG-06,LogicAnalyzer,310) (OSC-04,MiniScope,480) (UNO-01,ArduinoUno,150) (ESP-02,ESP32Dev,220) (GPS-10,Neo6M,190)
all head=BAT-11 | tail=GPS-10</div>
<p><strong>Done when:</strong> <code>GPS-10</code> sits right after <code>ESP-02</code>, <code>BAT-11</code> becomes the new <code>tail</code>, <code>reverseFirstK(3)</code> puts <code>GPS-10</code> at <code>head</code> while keeping <code>tail=BAT-11</code>, <code>reverseFirstK(99)</code> flips the whole chain with <code>all head=BAT-11 | tail=GPS-10</code>, and all 4 checks in <code>KiemTra</code> T3 pass.</p>

<h4>Task 4 — Detect corrupted pointer cycles and rotate the queue right by <code>k</code> slots (<code>f4</code>)</h4>
<p><strong>Why this step:</strong> Part 4a applies Floyd's cycle test from <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-luyen-tap-list">Lesson 1.5 (Problem 2)</a> to catch a corrupted pointer loop in <code>O(n)</code> time and <code>O(1)</code> space without a <code>HashSet</code>. Instead of repeating sorted-list merging (which you already practiced in Lessons 1.5 and 1.6), Part 4b gives you a fresh PE/interview variant: <strong>rotating a singly linked list right by <code>k</code> slots in place</strong> — moving the last <code>k</code> urgent calibration devices to the front by temporarily closing the chain into a ring (<code>last.next = head</code>) and cutting it at the new tail.</p>
<p><strong>What to do:</strong> Implement both methods in <code>DeviceList.java</code>:</p>
<ol>
<li><code>hasCycle(Node start)</code> — start both <code>slow</code> and <code>fast</code> at <code>start</code>; while <code>fast != null &amp;&amp; fast.next != null</code>, move <code>slow = slow.next</code> (+1) and <code>fast = fast.next.next</code> (+2); return <code>true</code> as soon as <code>slow == fast</code>, or <code>false</code> if <code>fast</code> reaches <code>null</code>.</li>
<li><code>rotateRight(int k)</code> — if the list has fewer than 2 nodes or <code>k &lt;= 0</code>, return immediately. Otherwise count length <code>n</code> while walking to <code>last</code>, compute <code>steps = k % n</code> (return if <code>steps == 0</code>), walk <code>n - steps - 1</code> hops from <code>head</code> to reach <code>newTail</code>, save <code>newHead = newTail.next</code>, temporarily close the ring (<code>last.next = head</code>), break it (<code>newTail.next = null</code>), and update <code>head = newHead; tail = newTail;</code>. Reuse the original <code>Node</code> instances in <code>O(n)</code> time and <code>O(1)</code> extra space.</li>
</ol>
<pre><code class="language-java">public static boolean hasCycle(Node start) {
    // slow moves 1, fast moves 2; meet =&gt; cycle
    return false;
}

public void rotateRight(int k) {
    // Count n &amp; find last; steps = k % n; find newTail at index (n - steps - 1)
    // Close ring last.next = head, cut newTail.next = null, update head &amp; tail
}</code></pre>
<p>Compile, run option <code>4</code>, and check <code>f4.txt</code>:</p>
<div class="out">clean hasCycle=false
corrupted hasCycle=true
before rotate: (A-01,CableKit,120) (A-02,SensorPack,250) (A-03,LogicPod,310) (A-04,PowerLab,390) (A-05,ScopePro,480)
after rotateRight(2): (A-04,PowerLab,390) (A-05,ScopePro,480) (A-01,CableKit,120) (A-02,SensorPack,250) (A-03,LogicPod,310) | head=A-04 | tail=A-03
after rotateRight(7): (A-02,SensorPack,250) (A-03,LogicPod,310) (A-04,PowerLab,390) (A-05,ScopePro,480) (A-01,CableKit,120) | head=A-02 | tail=A-01</div>
<p><strong>Done when:</strong> <code>clean hasCycle=false</code>, <code>corrupted hasCycle=true</code>, <code>rotateRight(2)</code> puts <code>A-04</code> at <code>head</code> and <code>A-03</code> at <code>tail</code>, <code>rotateRight(7)</code> rotates by <code>7 % 5 = 2</code> more slots to <code>head=A-02 | tail=A-01</code>, and all 6 checks in <code>KiemTra</code> T4 pass (including reference equality proving original <code>Node</code> reuse).</p>

<h4>Task 5 — Implement the doubly sentinel list and debug the circular duty roster (<code>f5</code>)</h4>
<p><strong>Why this step:</strong> A singly linked list cannot remove the last node or promote a known node to the front in <code>O(1)</code>. Here you practice both remaining Chapter 1 structures: Goodrich's sentinel doubly linked list (<a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-doubly-sentinel">Lesson 1.3</a>) and the <code>tail</code>-only circular singly linked list (<a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-slide-csd4-1">1.A Slides 13–15</a>). Before editing anything in Task 5, run <code>java Main</code>, choose <code>5</code> then <code>0</code>, and inspect the broken circular roster lines in <code>f5.txt</code>:</p>
<div class="out">roster trace: An(2) -&gt; An(1) -&gt; An(0) -&gt; Binh(0) -&gt; Chi(1) -&gt; Chi(0) -&gt; Chi(-1) -&gt; Chi(-2) -&gt; Chi(-3) -&gt; Chi(-4) -&gt; Chi(-5) -&gt; Chi(-6) -&gt; Chi(-7) -&gt; Chi(-8) -&gt; Chi(-9) -&gt; Chi(-10) -&gt; Chi(-11) -&gt; Chi(-12) -&gt; Chi(-13) -&gt; Chi(-14)
roster done: isEmpty=false | steps=20</div>
<p>Read that incident trace carefully! Two problems show up immediately:</p>
<ol>
<li><code>An(2) -&gt; An(1) -&gt; An(0)</code>: <code>An</code> hogs three turns in a row because <code>rotate()</code> is still empty (<code>TODO</code>), so <code>tail.next</code> never advances to the next student.</li>
<li><code>Chi(0) -&gt; Chi(-1) -&gt; ... -&gt; Chi(-14)</code> with <code>isEmpty=false | steps=20</code>: when only one student remains in a circular list, <code>head == tail</code> (<code>tail.next</code> points back to <code>tail</code> itself). The starter <code>removeFirst()</code> executes <code>tail.next = head.next;</code> without checking <code>if (head == tail) tail = null;</code> — so <code>Chi</code> stays linked to itself forever until <code>Main</code>'s safety guard stops the infinite loop at 20 steps!</li>
</ol>
<p><strong>What to do:</strong></p>
<ol>
<li>In <code>DoublySentinelList.java</code>, implement <code>addBetween(Device x, DNode p, DNode s)</code>, <code>remove(DNode n)</code> (rejecting <code>null</code>, <code>header</code>, and <code>trailer</code>), and <code>moveToFront(DNode n)</code> in <code>O(1)</code>. Notice that <code>header</code> and <code>trailer</code> eliminate every <code>null</code> edge check.<br><strong>Important for <code>moveToFront(n)</code>:</strong> Do <strong>not</strong> call <code>remove(n)</code> followed by <code>addBetween(...)</code>/<code>addFirst(...)</code> — <code>remove(n)</code> clears <code>n.prev</code>/<code>n.next</code> to <code>null</code> and decrements <code>size</code>, while <code>addBetween</code> allocates a brand-new <code>DNode</code> (breaking saved references and violating zero-allocation). Keep <code>size</code> unchanged, bridge <code>n</code>'s old neighbors (2 links), and rewire the 4 links between <code>header</code> and <code>header.next</code>.</li>
<li>In <code>CircularRoster.java</code> (where <code>addLast</code> is already provided using <code>tail</code> only, with <code>tail.next</code> as the front node): implement <code>rotate()</code> in <code>O(1)</code> (<code>if (tail != null) tail = tail.next;</code>), and <strong>fix the 1-node ring bug in <code>removeFirst()</code></strong> by checking <code>if (head == tail) tail = null; else tail.next = head.next;</code> and clearing <code>head.next = null;</code> before returning <code>head</code>.</li>
</ol>
<pre><code class="language-java">// DoublySentinelList.java
public DNode addBetween(Device x, DNode p, DNode s) { ... }   // O(1)
public Device remove(DNode n) { ... }                          // O(1), never delete header/trailer
public void moveToFront(DNode n) { ... }                       // O(1), rewire in place, keep size

// CircularRoster.java (addLast already provided)
public void rotate() { ... }                                   // O(1): tail = tail.next
public RNode removeFirst() { ... }                             // O(1): fix 1-node bug (head == tail)</code></pre>
<p>Compile, run option <code>5</code>, and check <code>f5.txt</code>:</p>
<div class="out">doubly forward: (ESP-02,ESP32Dev,220) (LOG-06,LogicAnalyzer,310) (UNO-01,ArduinoUno,150)
doubly backward: (UNO-01,ArduinoUno,150) (LOG-06,LogicAnalyzer,310) (ESP-02,ESP32Dev,220)
removedLast=(OSC-04,MiniScope,480) | keptFirstRef=true | size=3
roster trace: An(2) -&gt; Binh(0) -&gt; Chi(1) -&gt; An(1) -&gt; Chi(0) -&gt; An(0)
roster done: isEmpty=true | steps=6</div>
<p><strong>Done when:</strong> <code>doubly backward</code> is the exact mirror of <code>doubly forward</code>, <code>OSC-04</code> was dropped in <code>O(1)</code>, the circular roster completes all 6 duty slots cleanly with <code>isEmpty=true | steps=6</code>, and all 9 checks in <code>KiemTra</code> T5 pass (including <code>dl.header.next == d2 &amp;&amp; dl.size() == 3</code>).</p>

<h4>Task 6 — Fix real-world Java List API traps (<code>f6</code>)</h4>
<p><strong>Why this step:</strong> Outside exams, you rarely hand-code a linked list — you use <code>java.util.ArrayList</code> and <code>java.util.LinkedList</code> (<a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-java-list-api">Lesson 1.4</a> and <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-slide-csd4-1">1.A Slides 19–21</a>). Before editing <code>JavaListBench.java</code>, run <code>java Main</code>, enter <code>6</code> then <code>0</code>, and inspect <code>f6.txt</code>:</p>
<div class="out">n=500 | singlyIndexedHops=124750 | singlePassSteps=0 | sumFees=0
removeOverFee(&gt;300): ERROR ConcurrentModificationException
removeFeeValue(2): removed=false | fees=[10, 2, 30, 20]</div>
<p>Look closely at the first number: on a singly linked list like <code>DeviceList</code>, reading indices <code>0</code> through <code>499</code> in a loop jumps <code>0 + 1 + ... + 499 = 124,750</code> pointer hops (<code>n(n-1)/2 = O(n²)</code>). JDK's <code>java.util.LinkedList</code> is doubly linked, so its <code>get(i)</code> walks from whichever end is closer (roughly <code>n²/4 ≈ 62,500</code> hops for <code>n = 500</code>) — still <code>O(n²)</code>! By contrast, a single sequential <code>for-each</code>/<code>Iterator</code> pass visits every element once in <code>500</code> steps (<code>O(n)</code>). Meanwhile, calling <code>list.remove(d)</code> inside a <code>for-each</code> loop triggers the fail-fast <code>ConcurrentModificationException</code>.</p>
<p><strong>What to do:</strong> Fix all three methods in <code>JavaListBench.java</code>:</p>
<ol>
<li><code>sumFeesForEach(List&lt;Device&gt; list)</code> — traverse once with a <code>for-each</code> loop, accumulating <code>sum += d.fee</code> and incrementing <code>steps++</code> on each element, then return <code>new long[] { sum, steps }</code> (proving <code>O(n)</code> single-pass traversal directly from your loop on both <code>ArrayList</code> and <code>LinkedList</code>).</li>
<li><code>removeOverFee(LinkedList&lt;Device&gt; list, int maxFee)</code> — replace the buggy <code>for-each</code> with an explicit <code>Iterator&lt;Device&gt;</code> and call <code>it.remove()</code> so each deletion is <code>O(1)</code> with no exception.</li>
<li><code>removeFeeValue(ArrayList&lt;Integer&gt; fees, int feeValue)</code> — call <code>fees.remove(Integer.valueOf(feeValue))</code> so Java selects <code>remove(Object)</code> instead of <code>remove(int index)</code>.</li>
</ol>
<p>Compile, run option <code>6</code>, and check <code>f6.txt</code>:</p>
<div class="out">n=500 | singlyIndexedHops=124750 | singlePassSteps=500 | sumFees=150000
removeOverFee(&gt;300): removed=2 | left=[(UNO-01,ArduinoUno,150), (ESP-02,ESP32Dev,220)]
removeFeeValue(2): removed=true | fees=[10, 30, 20]</div>
<p><strong>Done when:</strong> <code>singlePassSteps=500</code> and <code>sumFees=150000</code> come directly from your <code>for-each</code> loop, <code>removeOverFee</code> removes 2 devices with zero exception, <code>removeFeeValue(2)</code> removes the value <code>2</code> (leaving <code>[10, 30, 20]</code>, not <code>[10, 2, 20]</code>), and all 3 checks in <code>KiemTra</code> T6 pass.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to update <code>tail</code> turns future inserts into "silent data loss".</strong> When you delete the last node in a singly linked list without moving <code>tail = prev</code> (or deleting the only node without setting <code>tail = null</code>), your list still prints cleanly right after deletion — so you think it passed! The bug only explodes on the <em>next</em> <code>addLast()</code>, which appends onto the unlinked ghost node while <code>head</code> never sees the new data. Always test <code>addLast()</code> immediately after every deletion, reversal, or rotation.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — reversing or unlinking before saving <code>next</code>, or updating only one direction in a doubly linked list.</strong> Writing <code>cur.next = prev</code> before saving <code>Node nxt = cur.next</code> severs the rest of the chain permanently. In <code>DoublySentinelList</code>, fixing <code>next</code> while forgetting <code>prev</code> makes <code>forwardLine()</code> look right while <code>backwardLine()</code> breaks — and calling <code>remove(n)</code> then <code>addBetween(...)</code> inside <code>moveToFront</code> allocates a new node and invalidates old references. Always verify <code>forwardLine()</code> and <code>backwardLine()</code> are exact mirrors and <code>size</code> stays unchanged.</p></div>
<table>
<thead><tr><th>Symptom</th><th>Root cause</th><th>How to fix</th></tr></thead>
<tbody>
<tr><td><code>removeByCode("OSC-04")</code> returns <code>false</code> even though <code>OSC-04</code> is printed in the list</td><td>Compared <code>String</code> objects with <code>==</code> (reference equality) instead of value equality; strings loaded from files are distinct heap objects</td><td>Always use <code>code.equals(cur.info.code)</code> (after checking <code>code != null</code>)</td></tr>
<tr><td>Circular roster loops forever on the last student (<code>Chi(-1) -&gt; Chi(-2) ...</code>, <code>steps=20</code>)</td><td>In a 1-node circular list, <code>head == tail</code> (<code>tail.next == tail</code>); running <code>tail.next = head.next</code> leaves <code>tail</code> non-null and self-looping</td><td>Handle the 1-node ring explicitly: <code>if (head == tail) tail = null; else tail.next = head.next;</code></td></tr>
<tr><td>Program hangs forever in Task 4 (<code>rotateRight</code> or <code>hasCycle</code>)</td><td>Closed the ring <code>last.next = head</code> in <code>rotateRight</code> and forgot to break <code>newTail.next = null</code>, or traversed an untrusted list with <code>while (p != null)</code></td><td>Always cut <code>newTail.next = null</code> after computing <code>newHead = newTail.next</code>; run <code>hasCycle</code> before walking untrusted chains</td></tr>
<tr><td><code>ConcurrentModificationException</code> in Task 6</td><td>Called <code>list.remove(d)</code> directly inside a <code>for (Device d : list)</code> loop, changing <code>modCount</code> behind the iterator's back</td><td>Obtain <code>Iterator&lt;Device&gt; it = list.iterator();</code> and delete via <code>it.remove()</code></td></tr>
<tr><td><code>removeFeeValue(fees, 2)</code> deletes <code>30</code> instead of <code>2</code></td><td><code>fees.remove(2)</code> binds to overload <code>remove(int index)</code>, removing element at index 2 (<code>30</code>)</td><td>Box explicitly: <code>fees.remove(Integer.valueOf(feeValue))</code> so Java calls <code>remove(Object)</code></td></tr>
<tr><td>Compilation fails in Eclipse / JDK 8 exam environment</td><td>Used Java 10+ <code>var</code>, Java 14+ arrow <code>switch</code>, or Java 9+ <code>List.of</code></td><td>Stick strictly to Java 8 types, classic <code>switch ... break</code>, and <code>new ArrayList&lt;Type&gt;()</code></td></tr>
</tbody>
</table>

<h3>💡 Hints</h3>
<p>Try each task on paper first (draw boxes and arrows!). Open one hint level at a time only if stuck.</p>
<details><summary>Hint 1 — Mental model &amp; edge-case checklist</summary>
<ul>
<li>For every method on <code>DeviceList</code>, test four shapes mentally before coding: (1) empty list, (2) 1-node list, (3) target at <code>head</code>, (4) target at <code>tail</code>.</li>
<li>In <code>reverseFirstK(k)</code>, remember that the original <code>head</code> (<code>oldFirst</code>) becomes the last node of the reversed prefix, so it must link directly to wherever <code>cur</code> stops.</li>
<li>In <code>rotateRight(k)</code>, normalize <code>steps = k % n</code> first! If <code>steps == 0</code>, do nothing; otherwise the last <code>steps</code> nodes move to the front, meaning the new tail sits at 0-based index <code>n - steps - 1</code>.</li>
<li>In <code>DoublySentinelList.moveToFront(n)</code>, do <strong>not</strong> call <code>remove(n)</code> then <code>addBetween(...)</code> (that nulls <code>n.prev</code>/<code>n.next</code>, shifts <code>size</code>, and allocates a new node) — leave <code>size</code> unchanged and rewire links directly.</li>
</ul>
</details>
<details><summary>Hint 2 — Step-by-step hand traces &amp; exact pointer orders</summary>
<ul>
<li><strong>Task 2 (<code>removeByCode</code>):</strong> In the <code>head</code> branch, after <code>head = head.next;</code> add <code>if (head == null) tail = null;</code>. In the loop branch, after <code>prev.next = cur.next;</code> add <code>if (cur == tail) tail = prev;</code>.</li>
<li><strong>Task 3b (<code>reverseFirstK(3)</code> hand trace on <code>A -&gt; B -&gt; C -&gt; D</code>, saving <code>oldFirst = A</code>):</strong></li>
</ul>
<table>
<thead><tr><th>Step</th><th><code>prev</code></th><th><code>cur</code></th><th><code>nxt</code></th><th><code>count</code></th><th>Links after step</th></tr></thead>
<tbody>
<tr><td>Start</td><td><code>null</code></td><td><code>A</code></td><td>—</td><td><code>0</code></td><td><code>A -&gt; B -&gt; C -&gt; D</code></td></tr>
<tr><td>Iter 1</td><td><code>A</code></td><td><code>B</code></td><td><code>B</code></td><td><code>1</code></td><td><code>null &lt;- A</code> &nbsp;|&nbsp; <code>B -&gt; C -&gt; D</code></td></tr>
<tr><td>Iter 2</td><td><code>B</code></td><td><code>C</code></td><td><code>C</code></td><td><code>2</code></td><td><code>null &lt;- A &lt;- B</code> &nbsp;|&nbsp; <code>C -&gt; D</code></td></tr>
<tr><td>Iter 3</td><td><code>C</code></td><td><code>D</code></td><td><code>D</code></td><td><code>3</code></td><td><code>null &lt;- A &lt;- B &lt;- C</code> &nbsp;|&nbsp; <code>D</code> (loop stops since <code>count == 3</code>)</td></tr>
<tr><td>Reconnect</td><td><code>C</code></td><td><code>D</code></td><td>—</td><td><code>3</code></td><td><code>head = prev (C)</code>, <code>oldFirst.next = cur (A -&gt; D)</code> =&gt; <code>C -&gt; B -&gt; A -&gt; D</code>. If <code>cur == null</code>, set <code>tail = oldFirst</code>.</td></tr>
</tbody>
</table>
<ul>
<li><strong>Task 4a (<code>hasCycle</code> trace on <code>C1 -&gt; C2 -&gt; C3 -&gt; C2</code>):</strong> Always guard <code>while (fast != null &amp;&amp; fast.next != null)</code> (check <code>fast != null</code> first!). Start <code>(slow, fast) = (C1, C1)</code> -&gt; step 1: <code>(C2, C3)</code> -&gt; step 2: <code>(C3, C3)</code> -&gt; meet, return <code>true</code>!</li>
<li><strong>Task 5b (<code>CircularRoster.removeFirst</code>):</strong> Because <code>tail.next</code> is the front node, when there is only 1 node, <code>head == tail</code>. Setting <code>tail = null</code> empties the ring; otherwise <code>tail.next = head.next</code> unlinks <code>head</code> while keeping the ring intact.</li>
</ul>
</details>
<details><summary>Hint 3 — Loop skeletons (fill in the blanks yourself)</summary>
<ul>
<li><strong><code>reverseFirstK(int k)</code> loop skeleton:</strong>
<pre><code class="language-java">Node oldFirst = head, prev = null, cur = head;
int count = 0;
while (cur != null &amp;&amp; count &lt; k) {
    // 1. Save cur.next into nxt
    // 2. Flip cur.next to prev
    // 3. Advance prev and cur; increment count
}
// 4. Update head, reconnect oldFirst.next = cur, and update tail if cur == null</code></pre>
</li>
<li><strong><code>rotateRight(int k)</code> skeleton:</strong>
<pre><code class="language-java">// 1. Walk to last while counting length n; compute steps = k % n (return if 0)
// 2. Walk (n - steps - 1) hops from head to newTail; save newHead = newTail.next
// 3. Close ring (last.next = head), cut (newTail.next = null), update head &amp; tail</code></pre>
</li>
<li><strong><code>DoublySentinelList.moveToFront(DNode n)</code> skeleton:</strong> Guard <code>n == null || n == header || n == trailer || n == header.next</code>; bridge <code>n.prev</code> and <code>n.next</code> (2 links); save <code>first = header.next</code> and set the 4 links between <code>header</code>, <code>n</code>, and <code>first</code> without changing <code>size</code>.</li>
<li><strong><code>JavaListBench.removeOverFee</code> loop skeleton:</strong> Obtain <code>Iterator&lt;Device&gt; it = list.iterator();</code>, loop <code>while (it.hasNext())</code>, read <code>Device d = it.next();</code>, and if <code>d.fee &gt; maxFee</code> call <code>it.remove(); removed++;</code>.</li>
</ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<p>Grade yourself strictly, just like an automated CSD201 PE checker. If the project fails to compile on Java 8, the whole submission scores 0.</p>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 (<code>f1</code>) — <code>addLastValid</code> filtering &amp; <code>O(1)</code> tail</td><td>1.5</td><td><code>f1.txt</code> matches exact 5 devices, <code>head=UNO-01</code>, <code>tail=PWR-08</code>, <code>count=5</code>; verify all 4 assertions in <code>KiemTra</code> T1 (including all-invalid input)</td></tr>
<tr><td>Task 2 (<code>f2</code>) — Fix both <code>removeByCode</code> bugs</td><td>2</td><td><code>f2.txt</code> deletes <code>OSC-04</code> via <code>.equals</code>, updates <code>tail</code> after deleting <code>CAM-08</code>, keeps <code>NEW-09</code> visible, sets <code>head=tail=null</code> on 1-node delete; verify <code>KiemTra</code> T2</td></tr>
<tr><td>Task 3 (<code>f3</code>) — <code>insertAfterCode</code> &amp; <code>reverseFirstK</code></td><td>1.5</td><td><code>f3.txt</code> shows <code>tail=BAT-11</code>, <code>reverseFirstK(3)</code>, and <code>reverseFirstK(99)</code> (<code>all head=BAT-11 | tail=GPS-10</code>); verify <code>KiemTra</code> T3 + confirm <code>O(1)</code> extra space in code</td></tr>
<tr><td>Task 4 (<code>f4</code>) — Floyd <code>hasCycle</code> &amp; <code>rotateRight</code></td><td>1.5</td><td><code>f4.txt</code> detects clean/corrupted chains and rotates by 2 and 7 (<code>k &gt;= size</code>); verify original node reuse and all 6 assertions in <code>KiemTra</code> T4 + confirm <code>O(1)</code> extra space in code</td></tr>
<tr><td>Task 5 (<code>f5</code>) — <code>DoublySentinelList</code> &amp; <code>CircularRoster</code></td><td>2</td><td><code>f5.txt</code> forward/backward lines mirror each other and circular trace finishes 6 steps with <code>isEmpty=true</code>; verify <code>p.next.prev == p</code>, zero-allocation <code>moveToFront</code>, and 1-node ring fix in <code>KiemTra</code> T5</td></tr>
<tr><td>Task 6 (<code>f6</code>) — <code>JavaListBench</code> (Iterator &amp; <code>ArrayList</code>)</td><td>1.5</td><td><code>f6.txt</code> outputs <code>singlePassSteps=500 | sumFees=150000</code>, removes 2 items without <code>ConcurrentModificationException</code>, removes value <code>2</code> instead of index <code>2</code>; verify <code>KiemTra</code> T6</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Compile cleanly on Java 8 + all 6 files match + <code>KiemTra</code> prints 30 PASS and <code>ALL TESTS PASSED</code></td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Compare your code against the reference solution below. Every custom data structure is hand-implemented in pure Java 8 without delegating to <code>java.util.LinkedList</code> (JDK collections are used only in <code>Main</code> for I/O lines and in <code>JavaListBench</code> where Task 6 explicitly practices the Java List API).</p>

<p><strong>1. Complete <code>DeviceList.java</code> (Tasks 1–4):</strong></p>
<pre><code class="language-java">import java.io.BufferedReader;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStreamReader;

public class DeviceList {
    public Node head;
    public Node tail;

    public boolean isEmpty() { return head == null; }
    public void clear() { head = null; tail = null; }

    public int size() {
        int n = 0;
        for (Node p = head; p != null; p = p.next) n++;
        return n;
    }

    public String toLine() {
        if (isEmpty()) return "(empty)";
        StringBuilder sb = new StringBuilder();
        for (Node p = head; p != null; p = p.next) {
            if (sb.length() &gt; 0) sb.append(' ');
            sb.append(p.info.toString());
        }
        return sb.toString();
    }

    public void loadFromFile(String path) throws IOException {
        clear();
        BufferedReader br = new BufferedReader(
                new InputStreamReader(new FileInputStream(path), "UTF-8"));
        try {
            String line;
            while ((line = br.readLine()) != null) {
                line = line.trim();
                if (line.isEmpty()) continue;
                String[] parts = line.split("&#92;&#92;s+");
                if (parts.length &lt; 3) continue;
                addLastValid(parts[0], parts[1], Integer.parseInt(parts[2]));
            }
        } finally {
            br.close();
        }
    }

    public void addLastRaw(Device d) {
        Node q = new Node(d, null);
        if (isEmpty()) { head = tail = q; }
        else { tail.next = q; tail = q; }
    }

    // Task 1: O(1) append with validation
    public void addLastValid(String code, String name, int fee) {
        if (code == null || fee &lt;= 0 || code.startsWith("TMP")) {
            return;
        }
        Node q = new Node(new Device(code, name, fee), null);
        if (isEmpty()) {
            head = tail = q;
        } else {
            tail.next = q;
            tail = q;
        }
    }

    // Task 2: O(n) delete with .equals() and full tail maintenance
    public boolean removeByCode(String code) {
        if (isEmpty() || code == null) {
            return false;
        }
        if (code.equals(head.info.code)) {
            head = head.next;
            if (head == null) {
                tail = null;
            }
            return true;
        }
        Node prev = head;
        Node cur = head.next;
        while (cur != null) {
            if (code.equals(cur.info.code)) {
                prev.next = cur.next;
                if (cur == tail) {
                    tail = prev;
                }
                return true;
            }
            prev = cur;
            cur = cur.next;
        }
        return false;
    }

    // Task 3a: O(n) insert after targetCode (or append if absent)
    public void insertAfterCode(String targetCode, Device x) {
        if (x == null) {
            return;
        }
        if (isEmpty()) {
            addLastRaw(x);
            return;
        }
        for (Node p = head; p != null; p = p.next) {
            if (p.info.code.equals(targetCode)) {
                Node q = new Node(x, p.next);
                p.next = q;
                if (p == tail) {
                    tail = q;
                }
                return;
            }
        }
        addLastRaw(x);
    }

    // Task 3b: O(min(k, n)) time, O(1) extra space in-place prefix reverse
    public void reverseFirstK(int k) {
        if (head == null || head.next == null || k &lt;= 1) {
            return;
        }
        Node oldFirst = head;
        Node prev = null;
        Node cur = head;
        int count = 0;
        while (cur != null &amp;&amp; count &lt; k) {
            Node nxt = cur.next;
            cur.next = prev;
            prev = cur;
            cur = nxt;
            count++;
        }
        head = prev;
        oldFirst.next = cur;
        if (cur == null) {
            tail = oldFirst;
        }
    }

    // Task 4a: O(n) time, O(1) space Floyd cycle detection
    public static boolean hasCycle(Node start) {
        Node slow = start;
        Node fast = start;
        while (fast != null &amp;&amp; fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                return true;
            }
        }
        return false;
    }

    // Task 4b: O(n) time, O(1) extra space in-place right rotation by k slots
    public void rotateRight(int k) {
        if (head == null || head.next == null || k &lt;= 0) {
            return;
        }
        int n = 1;
        Node last = head;
        while (last.next != null) {
            last = last.next;
            n++;
        }
        int steps = k % n;
        if (steps == 0) {
            return;
        }
        Node newTail = head;
        for (int i = 0; i &lt; n - steps - 1; i++) {
            newTail = newTail.next;
        }
        Node newHead = newTail.next;
        last.next = head;
        newTail.next = null;
        head = newHead;
        tail = newTail;
    }

    public int hopsToIndex(int index) {
        int hops = 0;
        Node p = head;
        while (p != null &amp;&amp; hops &lt; index) { p = p.next; hops++; }
        return hops;
    }
}</code></pre>

<p><strong>2. Complete <code>DoublySentinelList.java</code> and <code>CircularRoster.java</code> (Task 5):</strong></p>
<pre><code class="language-java">// --- DoublySentinelList.java ---
public class DoublySentinelList {
    public static class DNode {
        public Device info;
        public DNode prev, next;
        public DNode(Device info, DNode prev, DNode next) {
            this.info = info; this.prev = prev; this.next = next;
        }
    }
    public final DNode header;
    public final DNode trailer;
    private int size;

    public DoublySentinelList() {
        header = new DNode(null, null, null);
        trailer = new DNode(null, header, null);
        header.next = trailer;
        size = 0;
    }
    public int size() { return size; }
    public boolean isEmpty() { return size == 0; }

    public DNode addBetween(Device x, DNode p, DNode s) {
        DNode newest = new DNode(x, p, s);
        p.next = newest;
        s.prev = newest;
        size++;
        return newest;
    }
    public DNode addFirst(Device x) { return addBetween(x, header, header.next); }
    public DNode addLast(Device x) { return addBetween(x, trailer.prev, trailer); }

    public Device remove(DNode n) {
        if (n == null || n == header || n == trailer) return null;
        DNode pred = n.prev;
        DNode succ = n.next;
        pred.next = succ;
        succ.prev = pred;
        n.prev = null;
        n.next = null;
        size--;
        return n.info;
    }
    public Device removeLast() { return isEmpty() ? null : remove(trailer.prev); }

    public void moveToFront(DNode n) {
        if (n == null || n == header || n == trailer || n == header.next) return;
        n.prev.next = n.next;
        n.next.prev = n.prev;
        DNode first = header.next;
        n.prev = header;
        n.next = first;
        header.next = n;
        first.prev = n;
    }

    public String forwardLine() {
        if (isEmpty()) return "(empty)";
        StringBuilder sb = new StringBuilder();
        for (DNode p = header.next; p != trailer; p = p.next) {
            if (sb.length() &gt; 0) sb.append(' ');
            sb.append(p.info.toString());
        }
        return sb.toString();
    }
    public String backwardLine() {
        if (isEmpty()) return "(empty)";
        StringBuilder sb = new StringBuilder();
        for (DNode p = trailer.prev; p != header; p = p.prev) {
            if (sb.length() &gt; 0) sb.append(' ');
            sb.append(p.info.toString());
        }
        return sb.toString();
    }
}

// --- CircularRoster.java ---
public class CircularRoster {
    public static class RNode {
        public String student;
        public int slotsLeft;
        public RNode next;
        public RNode(String student, int slotsLeft) {
            this.student = student; this.slotsLeft = slotsLeft;
        }
    }
    public RNode tail;
    private int size;

    public boolean isEmpty() { return tail == null; }
    public int size() { return size; }

    public void addLast(String student, int slotsLeft) {
        RNode q = new RNode(student, slotsLeft);
        if (tail == null) {
            q.next = q;
            tail = q;
        } else {
            q.next = tail.next;
            tail.next = q;
            tail = q;
        }
        size++;
    }
    public RNode first() { return isEmpty() ? null : tail.next; }
    public void rotate() { if (tail != null) tail = tail.next; }

    public RNode removeFirst() {
        if (tail == null) return null;
        RNode head = tail.next;
        if (head == tail) tail = null;
        else tail.next = head.next;
        head.next = null;
        size--;
        return head;
    }
}</code></pre>

<p><strong>3. Complete <code>JavaListBench.java</code> (Task 6):</strong></p>
<pre><code class="language-java">import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedList;
import java.util.List;

public class JavaListBench {
    public static long[] sumFeesForEach(List&lt;Device&gt; list) {
        long sum = 0L;
        long steps = 0L;
        for (Device d : list) {
            sum += d.fee;
            steps++;
        }
        return new long[] { sum, steps };
    }

    public static int removeOverFee(LinkedList&lt;Device&gt; list, int maxFee) {
        int removed = 0;
        Iterator&lt;Device&gt; it = list.iterator();
        while (it.hasNext()) {
            Device d = it.next();
            if (d.fee &gt; maxFee) {
                it.remove();
                removed++;
            }
        }
        return removed;
    }

    public static boolean removeFeeValue(ArrayList&lt;Integer&gt; fees, int feeValue) {
        return fees.remove(Integer.valueOf(feeValue));
    }
}</code></pre>

<p><strong>4. Compile, run all PE outputs, and run <code>KiemTra</code> (already in your Setup folder):</strong></p>
<pre><code class="language-bash">javac *.java
printf "7&#92;n0&#92;n" | java Main
java KiemTra</code></pre>
<div class="out">[f1] -&gt; f1.txt (5 devices)
[f2] -&gt; f2.txt
[f3] -&gt; f3.txt
[f4] -&gt; f4.txt
[f5] -&gt; f5.txt
[f6] -&gt; f6.txt
PASS T1 loadFromFile valid count
PASS T1 loadFromFile order
PASS T1 head and tail
PASS T1 all invalid leaves empty
PASS T2 remove middle by value (not ==)
PASS T2 remove tail updates tail
PASS T2 addLast after tail removal
PASS T2 remove head then last -&gt; both null
PASS T3 insertAfter tail updates tail
PASS T3 reverseFirstK(3) prefix
PASS T3 reverseFirstK(3) keeps tail
PASS T3 reverseFirstK(99) updates tail to old head
PASS T4 hasCycle clean is false
PASS T4 hasCycle loop is true
PASS T4 hasCycle null is false
PASS T4 rotateRight(2) head/tail
PASS T4 rotateRight reuses original nodes (no new Node)
PASS T4 rotateRight(7) handles k &gt;= size
PASS T5 doubly moveToFront forward
PASS T5 doubly moveToFront backward
PASS T5 doubly moveToFront keeps same DNode &amp; size
PASS T5 doubly invariant p.next.prev == p
PASS T5 doubly removeLast
PASS T5 circular first is tail.next
PASS T5 circular rotate moves Binh to front
PASS T5 circular removeFirst removes Binh
PASS T5 circular removeFirst last -&gt; empty
PASS T6 sumFeesForEach sum and steps
PASS T6 removeOverFee iterator safe
PASS T6 removeFeeValue removes value 2 not index 2
ALL TESTS PASSED</div>
<p><strong>Why each design choice matters:</strong> <code>addLastValid</code> guards invalid data up front so the list never holds dirty nodes; <code>removeByCode</code> separates the <code>head</code> case from the <code>prev/cur</code> loop so <code>tail</code> is updated on every path; <code>reverseFirstK</code> saves <code>oldFirst</code> once so reattaching the suffix takes <code>O(1)</code>; <code>rotateRight</code> normalizes <code>k % n</code> and temporarily closes <code>last.next = head</code> before cutting <code>newTail.next = null</code> so existing nodes are reused in <code>O(1)</code> extra space; <code>DoublySentinelList</code> eliminates null checks completely and rewires <code>moveToFront</code> in place without changing <code>size</code>; and <code>CircularRoster.removeFirst</code> checks <code>head == tail</code> so removing the final student sets <code>tail = null</code> cleanly.</p>
</details>

<h3>🚀 Extra challenge</h3>
<p>Finished early and want interview-level polish? Try these three extensions in your local folder:</p>
<ol>
<li><strong>Find the exact cycle entry node (Floyd phase 2):</strong> Add <code>public static Node findCycleEntry(Node start)</code> to <code>DeviceList</code>. After <code>slow</code> and <code>fast</code> meet, reset one pointer to <code>start</code> and step both by 1 until they meet again. <strong>Done when:</strong> On the corrupted chain in <code>f4</code> (where <code>A-03.next = A-02</code>), your method returns the exact <code>A-02</code> node in <code>O(n)</code> time and <code>O(1)</code> space.</li>
<li><strong>Reverse every group of <code>k</code> nodes:</strong> Generalize <code>reverseFirstK</code> into <code>reverseInGroups(int k)</code> so a 7-device list with <code>k = 3</code> reverses nodes 0–2, then 3–5, and leaves node 6 intact, with both <code>head</code> and <code>tail</code> valid. <strong>Done when:</strong> Adding a new device via <code>addLastRaw</code> afterwards appends right after the true last node.</li>
<li><strong>Fixed-capacity LRU shelf preview:</strong> Wrap your <code>DoublySentinelList</code> with capacity <code>3</code>. For this lab, locate an existing node by device code using a linear <code>O(n)</code> scan helper <code>findByCode(String code)</code> from <code>header.next</code> to <code>trailer</code> (later in Chapter 7, <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-bam">Lesson 7.1</a>, you will replace that scan with a <code>HashMap&lt;String, DNode&gt;</code> to make the whole LRU cache <code>O(1)</code>). On a hit, call <code>moveToFront(node)</code>; on a miss, if <code>size() == 3</code> call <code>removeLast()</code> in <code>O(1)</code>, then <code>addFirst(device)</code>. <strong>Done when:</strong> Running the 5-access sequence <code>UNO-01</code>, <code>ESP-02</code>, <code>OSC-04</code>, <code>UNO-01</code>, <code>LOG-06</code> promotes <code>UNO-01</code> on access #4, evicts <code>ESP-02</code> (not <code>UNO-01</code>!) on access #5, and leaves <code>forwardLine()</code> in exact order <code>LOG-06 -&gt; UNO-01 -&gt; OSC-04</code> with <code>size=3</code> and a matching mirrored <code>backwardLine()</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>Where this shows up on the job:</strong> In backend services (Java Spring Boot or Node.js), you rarely write a raw <code>Node</code> class for business CRUD, yet Chapter 1 concepts decide real system performance: choosing <code>ArrayList</code> over <code>LinkedList</code> for cache-friendly random reads, avoiding <code>O(n²)</code> indexed loops over linked collections, using doubly linked lists under the hood of LRU caches (just like Redis/Guava caches), and using safe iterators when pruning active sessions or expired tasks.</p>
<ul>
<li><strong>Interview Q1: "Why is <code>ArrayList</code> usually faster than <code>LinkedList</code> in Java even when inserting?"</strong><br><strong>Sample answer:</strong> <code>LinkedList</code> only inserts in <code>O(1)</code> if you already hold a <code>ListIterator</code> at that exact node; <code>list.add(k, x)</code> still walks <code>O(k)</code> nodes. Meanwhile, <code>ArrayList</code> stores references contiguously in memory, which is far friendlier to CPU caches, and appending at the end is amortized <code>O(1)</code>.</li>
<li><strong>Interview Q2: "Can you delete the last node of a singly linked list in <code>O(1)</code> if you have a <code>tail</code> pointer?"</strong><br><strong>Sample answer:</strong> No, it is still <code>O(n)</code>. Knowing <code>tail</code> tells you which node to remove, but you need its predecessor to set <code>prev.next = null</code> and <code>tail = prev</code>. That requires walking from <code>head</code> unless you add a <code>prev</code> pointer (doubly linked list).</li>
<li><strong>Interview Q3: "How do you detect a cycle in a linked list using <code>O(1)</code> memory?"</strong><br><strong>Sample answer:</strong> Use Floyd's two pointers: <code>slow</code> moves 1 node per step and <code>fast</code> moves 2. If there is no cycle, <code>fast</code> hits <code>null</code>; if there is a cycle, <code>fast</code> closes the gap by 1 each step inside the loop and is guaranteed to meet <code>slow</code> in <code>O(n)</code> time.</li>
</ul>
<p>Continue sharpening these patterns in <a href="/courses/dsa-interview">Coding Interview Prep</a>, <a href="/courses/java-core-chuyen-sau">Java Core In Depth</a>, or follow the <a href="/roadmap/dsa">DSA roadmap</a>.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Singly linked list</span><span class="v">A chain of nodes where each node stores data plus one <code>next</code> reference; <code>O(1)</code> head/tail append, <code>O(n)</code> tail removal.</span></div>
<div class="kv"><span class="k">Head &amp; tail invariant</span><span class="v">The rule that <code>head</code> always points to the first node, <code>tail</code> to the last node, and both are <code>null</code> when the list is empty.</span></div>
<div class="kv"><span class="k">Sentinel node (header / trailer / dummy)</span><span class="v">A non-data guard node that eliminates empty-list and boundary <code>null</code> checks in insertions, deletions, and merges.</span></div>
<div class="kv"><span class="k">Circular linked list</span><span class="v">A ring where the last node's <code>next</code> points back to the first node; storing only <code>tail</code> makes <code>rotate()</code> <code>O(1)</code>.</span></div>
<div class="kv"><span class="k">In-place algorithm</span><span class="v">Transforms the structure by rewiring existing nodes using <code>O(1)</code> extra memory without allocating new data nodes.</span></div>
<div class="kv"><span class="k">Floyd's cycle detection</span><span class="v">Two pointers moving at speed 1 and speed 2 to detect a loop in <code>O(n)</code> time and <code>O(1)</code> extra space.</span></div>
<div class="kv"><span class="k">Fail-fast iterator</span><span class="v">A Java collection iterator that checks <code>modCount</code> and throws <code>ConcurrentModificationException</code> if the list is structurally modified directly during iteration.</span></div>
<div class="kv"><span class="k">Right rotation (<code>rotateRight</code>)</span><span class="v">Shifts the last <code>k % n</code> nodes to the front by temporarily linking <code>last.next = head</code> and cutting at <code>newTail.next = null</code> in <code>O(n)</code> time and <code>O(1)</code> space.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A real PE-style linked-list project is won by <strong>invariants, not luck</strong>: check empty, 1-node, <code>head</code>, and <code>tail</code> after every mutation.</li>
<li>In Java, compare <code>String</code> values with <code>.equals()</code> — never <code>==</code> — because strings loaded from files are new objects on the heap.</li>
<li>Three-pointer prefix reversal (<code>O(k)</code>, <code>O(1)</code> space), Floyd's cycle test (<code>O(n)</code>, <code>O(1)</code> space), and in-place right rotation (<code>O(n)</code>, <code>O(1)</code> space) are reusable templates for both PE and technical interviews.</li>
<li>Sentinels (<code>header</code>/<code>trailer</code>) make doubly linked lists bug-resistant, and holding only <code>tail</code> gives circular lists <code>O(1)</code> <code>addLast</code>, <code>removeFirst</code>, and <code>rotate</code>.</li>
<li>With JDK lists, never write <code>for (i) linkedList.get(i)</code> (<code>O(n²)</code>), always delete during iteration with <code>Iterator.remove()</code>, and box integers with <code>Integer.valueOf(...)</code> to remove by value. Next up: test yourself with <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-quiz-ch1">Chapter 1 Quiz</a>.</li>
</ul>
<a class="link-card" href="https://docs.oracle.com/javase/tutorial/collections/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Oracle Java Tutorials — Collections Trail</span><span class="lc-sub">Official guide to the List interface, ArrayList vs LinkedList trade-offs, and safe Iterator traversal.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/8/docs/api/java/util/LinkedList.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 8 API — java.util.LinkedList</span><span class="lc-sub">Exact Javadoc for JDK 8 methods, fail-fast iterator behavior, and doubly linked implementation notes.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se8/html/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Java Language Specification — Java SE 8</span><span class="lc-sub">Reference for Java 8 syntax rules so your PE code always compiles cleanly in JDK 8 environments.</span></span>
</a>
<a class="link-card" href="https://visualgo.net/en" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">VisuAlgo — Linked List Animations</span><span class="lc-sub">Step through singly, doubly, and circular pointer updates visually when tracing tricky edge cases.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Lab 1 · Danh sách &amp; Danh sách liên kết</span>
<h2>Dựng quầy quản lý thiết bị LabFlow đúng khuôn đề thi thực hành CSD201</h2>
<p class="lead">Hãy làm xong <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-on-ch1">bài thực hành 1.6</a> trước rồi mới vào lab này. Đây là một dự án đề PE (Practical Exam — thi thực hành) thu nhỏ bằng Java 8 trên bộ dữ liệu thiết bị phòng lab <strong>LabFlow</strong> hoàn toàn mới: bạn tự tay cài đặt, bắt lỗi và kiểm thử đủ các cấu trúc Chương 1 — danh sách liên kết đơn, danh sách liên kết đôi có nút lính canh, danh sách vòng đơn và Java List API — rồi ghi kết quả ra các tệp <code>f1.txt</code> đến <code>f6.txt</code>.</p>

<h3>🎬 Bối cảnh</h3>
<p>Giả sử bạn đang ở tuần 3 đồ án SWP391 <strong>LabFlow</strong> (hệ thống đặt phòng lab và mượn thiết bị IoT tại FPTU). Quầy thiết bị cần một công cụ Java 8 gọn nhẹ chạy tại chỗ để quản lý kho đồ cho mượn — mạch Arduino, ESP32, máy hiện sóng mini, nguồn cấp điện — cùng vòng trực phòng lab xoay ca cho sinh viên. Trưởng nhóm giao cho bạn một project khởi đầu thiết kế theo đúng khuôn <strong>đề PE mô phỏng môn CSD201</strong> (đề thật 85 phút, chiếm 30% điểm môn, xem <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-on-pe">bài 9.1</a> và <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-final-exam-pe">tổng quan PE</a>): các lớp cho sẵn, hàm <code>Main</code> có menu chọn, tệp dữ liệu <code>devices.in</code> đã nạp sẵn, và mỗi hàm <code>f1()</code>–<code>f6()</code> ghi đáp án ra tệp <code>f1.txt</code>–<code>f6.txt</code> để đối chiếu từng dòng.</p>
<p>Trước khi gõ mã, hãy giữ trong đầu ba liên tưởng đời thường cho ba cấu trúc của chương:</p>
<ul>
<li><strong>Danh sách liên kết đơn (singly linked list) = đoàn tàu nối toa.</strong> Mỗi toa chỉ có móc kéo tới toa kế tiếp. Muốn đi tới toa số 5, bạn bắt buộc đi bộ qua toa 1–4 (<code>O(n)</code>). Giữ thêm con trỏ <code>tail</code> (nút cuối) giống như biết sẵn toa cuối đang ở đâu để móc thêm toa mới trong <code>O(1)</code> — nhưng muốn tháo toa cuối lại vẫn phải đi bộ từ đầu tàu để tìm toa áp chót (<code>O(n)</code>).</li>
<li><strong>Danh sách liên kết đôi có nút lính canh (doubly linked list with sentinels) = hàng ghế nối móc hai chiều kẹp giữa hai cọc rào cố định (<code>header</code> và <code>trailer</code>).</strong> Vì mọi chiếc ghế thật đều có hàng xóm ở cả hai phía, khi chèn hoặc tháo một chiếc ghế bạn không bao giờ phải hỏi "nó có sát vách không?" — xoá sạch nhánh <code>null</code>, thao tác <code>O(1)</code>.</li>
<li><strong>Danh sách liên kết vòng đơn (circular singly linked list) = vòng xoay phát phiếu trực phòng lab.</strong> Không có điểm dừng <code>null</code> ở cuối. Chỉ cần cầm mỗi <code>tail</code> là nắm được cả cuối hàng (<code>tail</code>) lẫn đầu hàng (<code>tail.next</code>), nên xoay người tiếp theo lên đầu chỉ tốn đúng một dòng <code>tail = tail.next</code> trong <code>O(1)</code>.</li>
</ul>
<div class="note-ct"><strong>Góc thực tế &amp; an toàn hệ thống:</strong> Trên backend thật (như các dịch vụ Express/Java đứng sau Cloudflare ở cuongthai.com, nơi Cloudflare tự cắt request nếu chạy quá khoảng 100–125 giây và trả lỗi 524), một vòng lặp <code>O(n²)</code> ẩn như <code>linkedList.get(i)</code> hay một lỗi con trỏ tạo chu trình vô hạn không còn là lỗi bài tập — kẻ xấu gửi danh sách lớn hoặc dữ liệu kích hoạt vòng lặp là có thể làm treo luồng xử lý (tấn công từ chối dịch vụ bằng độ phức tạp — algorithmic complexity DoS). Các nhiệm vụ 2, 4 và 6 rèn cho bạn cách phát hiện và triệt tiêu những lỗi đó ngay từ gốc.</div>
<p><strong>Các bài nền được luyện trong lab:</strong> <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-slide-csd4-1">1.A Slide 1–23</a>, <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-mang">1.1 Mảng &amp; mảng động</a>, <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-linked-list">1.2 Danh sách liên kết đơn, vòng &amp; đôi</a>, <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-doubly-sentinel">1.3 Danh sách liên kết đôi &amp; nút lính canh</a>, <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-java-list-api">1.4 Java thực chiến: ArrayList vs LinkedList</a>, <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-luyen-tap-list">1.5 Ba bài toán danh sách kinh điển</a>, và <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-on-ch1">1.6 Thực hành Chương 1</a> (làm xong 1.6 rồi vào lab này; lab dùng dữ liệu <code>Device</code> hoàn toàn mới và quy trình ghi tệp kiểu PE). <strong>Thời lượng dự kiến:</strong> 75–90 phút.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">NV 1 · f1</span><span class="lz-t">Lọc nạp vào cuối</span><span class="lz-d">Đọc <code>devices.in</code>, bỏ phí cọc không dương và mã <code>TMP</code>, nối cuối <code>O(1)</code> giữ đúng <code>head</code>/<code>tail</code>.</span></div>
<div class="lz-step"><span class="lz-k">NV 2 · f2</span><span class="lz-t">Bắt lỗi hàm xoá</span><span class="lz-d">Chẩn đoán và sửa 2 lỗi âm thầm có sẵn: so sánh <code>String</code> bằng <code>==</code> và quên cập nhật <code>tail</code>.</span></div>
<div class="lz-step"><span class="lz-k">NV 3 · f3</span><span class="lz-t">Chèn sau &amp; đảo k nút</span><span class="lz-d">Chèn ngay sau mã thiết bị (cập nhật <code>tail</code> nếu cần) và đảo ngược <code>k</code> nút đầu tại chỗ trong <code>O(k)</code>.</span></div>
<div class="lz-step"><span class="lz-k">NV 4 · f4</span><span class="lz-t">Chu trình &amp; xoay k bước</span><span class="lz-d">Bắt lỗi vòng lặp con trỏ bằng Floyd rùa-thỏ và xoay danh sách sang phải <code>k</code> bước tại chỗ trong <code>O(n)</code>.</span></div>
<div class="lz-step"><span class="lz-k">NV 5 · f5</span><span class="lz-t">Đôi lính canh &amp; gỡ lỗi vòng</span><span class="lz-d">Cài <code>moveToFront</code>/<code>removeLast</code> nhờ lính canh, viết <code>rotate</code> <code>O(1)</code> và sửa lỗi vòng 1 nút ở <code>removeFirst</code>.</span></div>
<div class="lz-step"><span class="lz-k">NV 6 · f6</span><span class="lz-t">Sửa bẫy Java List API</span><span class="lz-d">Đếm bước duyệt <code>O(n)</code> so với nhảy chỉ số <code>O(n²)</code>, sửa <code>ConcurrentModificationException</code> bằng <code>Iterator</code> và sửa <code>ArrayList.remove</code>.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Sau khi tự tay hoàn thành lab này mà chưa mở lời giải, bạn làm được các việc sau:</p>
<ul>
<li>Biên dịch và chạy trọn vẹn một project Java 8 gói mặc định (default package) đúng khuôn đề PE: đọc dữ liệu từ <code>devices.in</code> và xuất đúng từng dòng các tệp <code>f1.txt</code>–<code>f6.txt</code>.</li>
<li>Giữ vững bất biến (invariant — điều kiện luôn phải đúng) của <code>head</code> và <code>tail</code> qua mọi ca biên: danh sách rỗng, danh sách 1 nút, thay đổi ở giữa và thay đổi ở cuối.</li>
<li>Nhìn triệu chứng bắt đúng bệnh của lỗi con trỏ và Java thực tế: so sánh chuỗi bằng <code>==</code>, nút "ma" do <code>tail</code> bị lệch, chu trình làm treo vòng lặp, và ngoại lệ <code>ConcurrentModificationException</code> (ngoại lệ sửa đổi đồng thời).</li>
<li>Tự cài được đủ cả ba biến thể danh sách liên kết của Chương 1 (đơn, đôi có lính canh <code>header</code>/<code>trailer</code>, vòng đơn chỉ giữ <code>tail</code>) và giải thích đúng độ phức tạp Big-O của từng thao tác.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (cho cả lab):</strong></p><ul><li>Mọi tệp <code>.java</code> biên dịch sạch theo chuẩn Java 8 (không <code>var</code>, không <code>switch</code> mũi tên, không <code>List.of</code>, không thư viện ngoài).</li><li>Chạy <code>Main</code> với lựa chọn <code>7</code> rồi <code>0</code> tạo ra 6 tệp <code>f1.txt</code>–<code>f6.txt</code> khớp từng dòng với output mong đợi bên dưới.</li><li>Chạy bộ tự kiểm <code>KiemTra</code> (đặt sẵn ngay trong mục Chuẩn bị — không cần mở lời giải) in <code>PASS</code> cho cả 30 phép thử và kết thúc bằng <code>ALL TESTS PASSED</code>.</li></ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Công cụ cần có:</strong> JDK 8 (hoặc JDK mới hơn nhưng chỉ viết cú pháp Java 8 — xem lại <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-cai-dat">bài 0.4</a> để cài JDK &amp; Eclipse) cùng terminal hoặc Eclipse. Đặt toàn bộ tệp ở <strong>gói mặc định</strong> (không viết dòng <code>package ...;</code> ở đầu tệp), giống hệt cấu trúc project đề PE.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Dữ liệu &amp; lớp mẫu</span><span class="lz-v"><code>devices.in</code> (dữ liệu thô) + <code>Device.java</code> (mã, tên, phí cọc) + <code>Node.java</code> (nút liên kết đơn).</span></div>
<div class="lz-layer"><span class="lz-k">Cấu trúc tự cài</span><span class="lz-v"><code>DeviceList.java</code> (liên kết đơn, NV 1–4) · <code>DoublySentinelList.java</code> &amp; <code>CircularRoster.java</code> (NV 5).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng JDK List</span><span class="lz-v"><code>JavaListBench.java</code> (NV 6: <code>LinkedList</code>, <code>ArrayList</code> và xoá an toàn bằng <code>Iterator</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Chạy PE &amp; tự chấm</span><span class="lz-v"><code>Main.java</code> (menu 1–7, ghi <code>f1.txt</code>–<code>f6.txt</code>) + <code>KiemTra.java</code> (30 phép thử PASS/FAIL đặt sẵn ở Chuẩn bị).</span></div>
</div>

<p>Tạo thư mục <code>lab1-labflow/</code> chứa các tệp khởi đầu bên dưới, sau đó biên dịch và chạy ngay trong thư mục đó:</p>
<pre><code class="language-bash">mkdir lab1-labflow
cd lab1-labflow
# Dat tep devices.in va 8 tep .java khoi dau (gom ca KiemTra.java) vao day
javac *.java
java Main</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>lab1-labflow/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu csd201-lab-1 (9 tệp khởi đầu)
# Chạy bên trong thư mục lab1-labflow/ vừa tạo ở trên

cat &gt; CircularRoster.java &lt;&lt;'EOF'
public class CircularRoster {
    public static class RNode {
        public String student;
        public int slotsLeft;
        public RNode next;

        public RNode(String student, int slotsLeft) {
            this.student = student;
            this.slotsLeft = slotsLeft;
        }
    }

    public RNode tail;
    private int size;

    public boolean isEmpty() {
        return tail == null;
    }

    public int size() {
        return size;
    }

    // Them vao cuoi danh sach vong trong O(1), chi giu con tro tail (tail.next la nut dau)
    public void addLast(String student, int slotsLeft) {
        RNode q = new RNode(student, slotsLeft);
        if (tail == null) {
            q.next = q;
            tail = q;
        } else {
            q.next = tail.next;
            tail.next = q;
            tail = q;
        }
        size++;
    }

    public RNode first() {
        return isEmpty() ? null : tail.next;
    }

    // Nhiem vu 5b: xoay vong O(1) — dua nguoi dung dau (tail.next) ra cuoi hang
    public void rotate() {
        // TODO: neu khong rong, doi tail sang tail.next
    }

    // Nhiem vu 5b — MA CO Y HONG: thieu nhanh xu ly vong con dung 1 nut (head == tail)
    // Khi xoa nut cuoi cung, tail van khac null va tu tro ve chinh no -&gt; lap vo han
    public RNode removeFirst() {
        if (tail == null) {
            return null;
        }
        RNode head = tail.next;
        tail.next = head.next;
        size--;
        return head;
    }
}
EOF

cat &gt; Device.java &lt;&lt;'EOF'
public class Device {
    public String code;
    public String name;
    public int fee;

    public Device(String code, String name, int fee) {
        this.code = code;
        this.name = name;
        this.fee = fee;
    }

    @Override
    public String toString() {
        return "(" + code + "," + name + "," + fee + ")";
    }
}
EOF

cat &gt; DeviceList.java &lt;&lt;'EOF'
import java.io.BufferedReader;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStreamReader;

public class DeviceList {
    public Node head;
    public Node tail;

    public boolean isEmpty() {
        return head == null;
    }

    public void clear() {
        head = null;
        tail = null;
    }

    public int size() {
        int n = 0;
        for (Node p = head; p != null; p = p.next) {
            n++;
        }
        return n;
    }

    public String toLine() {
        if (isEmpty()) {
            return "(empty)";
        }
        StringBuilder sb = new StringBuilder();
        for (Node p = head; p != null; p = p.next) {
            if (sb.length() &gt; 0) {
                sb.append(' ');
            }
            sb.append(p.info.toString());
        }
        return sb.toString();
    }

    public void loadFromFile(String path) throws IOException {
        clear();
        BufferedReader br = new BufferedReader(
                new InputStreamReader(new FileInputStream(path), "UTF-8"));
        try {
            String line;
            while ((line = br.readLine()) != null) {
                line = line.trim();
                if (line.isEmpty()) {
                    continue;
                }
                String[] parts = line.split("&#92;&#92;s+");
                if (parts.length &lt; 3) {
                    continue;
                }
                String code = parts[0];
                String name = parts[1];
                int fee = Integer.parseInt(parts[2]);
                addLastValid(code, name, fee);
            }
        } finally {
            br.close();
        }
    }

    // Helper dung cho cac bai kiem thu va chuan bi du lieu
    public void addLastRaw(Device d) {
        Node q = new Node(d, null);
        if (isEmpty()) {
            head = tail = q;
        } else {
            tail.next = q;
            tail = q;
        }
    }

    // Nhiem vu 1 (f1): chi them vao cuoi khi fee &gt; 0 va code KHONG bat dau bang "TMP"
    public void addLastValid(String code, String name, int fee) {
        // TODO: bo qua thiet bi khong hop le; them vao cuoi trong O(1) va cap nhat head/tail
    }

    // Nhiem vu 2 (f2) — MA CO Y HONG: sua 2 loi am tham trong ham xoa nay
    // Loi 1: so sanh chuoi bang == thay vi .equals(...)
    // Loi 2: quen cap nhat tail khi xoa nut cuoi hoac nut duy nhat
    public boolean removeByCode(String code) {
        if (isEmpty() || code == null) {
            return false;
        }
        if (head.info.code == code) {
            head = head.next;
            return true;
        }
        Node prev = head;
        Node cur = head.next;
        while (cur != null) {
            if (cur.info.code == code) {
                prev.next = cur.next;
                return true;
            }
            prev = cur;
            cur = cur.next;
        }
        return false;
    }

    // Nhiem vu 3a (f3): chen thiet bi x ngay SAU nut co ma targetCode
    // Neu khong tim thay targetCode (hoac danh sach rong), them x vao cuoi danh sach
    public void insertAfterCode(String targetCode, Device x) {
        // TODO: tim nut co code bang targetCode; chen ngay sau no; nho cap nhat tail neu can
    }

    // Nhiem vu 3b (f3): dao nguoc k nut DAU TIEN tai cho — O(min(k, n)) thoi gian, O(1) bo nho phu
    // Neu k &lt;= 1 hoac danh sach it hon 2 nut thi giu nguyen; neu k &gt;= size thi dao toan bo
    public void reverseFirstK(int k) {
        // TODO: dung 3 con tro prev/cur/nxt dao toi da k nut dau, noi lai voi phan duoi va cap nhat head/tail
    }

    // Nhiem vu 4a (f4): phat hien chu trinh bang thuat toan Floyd (rua va tho), O(n) thoi gian, O(1) bo nho
    public static boolean hasCycle(Node start) {
        // TODO: dung slow (+1) va fast (+2)
        return false;
    }

    // Nhiem vu 4b (f4): xoay danh sach sang phai k buoc tai cho — O(n) thoi gian, O(1) bo nho phu
    // Tai su dung cac nut goc (khong tao Node moi), xu ly k &gt;= size bang k % n, cap nhat head va tail
    public void rotateRight(int k) {
        // TODO: tinh do dai n, steps = k % n, tim newTail o vi tri n - steps - 1, noi vong tam roi cat tai newTail
    }

    // Dem so buoc nhay con tro khi doc vi tri index tren danh sach don (phuc vu Nhiem vu 6)
    public int hopsToIndex(int index) {
        int hops = 0;
        Node p = head;
        while (p != null &amp;&amp; hops &lt; index) {
            p = p.next;
            hops++;
        }
        return hops;
    }
}
EOF

cat &gt; DoublySentinelList.java &lt;&lt;'EOF'
public class DoublySentinelList {
    public static class DNode {
        public Device info;
        public DNode prev;
        public DNode next;

        public DNode(Device info, DNode prev, DNode next) {
            this.info = info;
            this.prev = prev;
            this.next = next;
        }
    }

    public final DNode header;
    public final DNode trailer;
    private int size;

    public DoublySentinelList() {
        header = new DNode(null, null, null);
        trailer = new DNode(null, header, null);
        header.next = trailer;
        size = 0;
    }

    public int size() {
        return size;
    }

    public boolean isEmpty() {
        return size == 0;
    }

    // Nhiem vu 5a: chen x vao giua nut p (truoc) va s (sau) trong O(1)
    public DNode addBetween(Device x, DNode p, DNode s) {
        // TODO: tao nut moi noi hai chieu voi p va s, tang size
        return null;
    }

    public DNode addFirst(Device x) {
        return addBetween(x, header, header.next);
    }

    public DNode addLast(Device x) {
        return addBetween(x, trailer.prev, trailer);
    }

    // Nhiem vu 5a: thao nut n (khong phai header/trailer) trong O(1)
    public Device remove(DNode n) {
        // TODO: cap nhat n.prev.next va n.next.prev, giam size, tra ve n.info
        return null;
    }

    public Device removeLast() {
        if (isEmpty()) {
            return null;
        }
        return remove(trailer.prev);
    }

    // Nhiem vu 5a: dua nut n dang co san trong danh sach len ngay sau header trong O(1)
    // Khong goi remove(n) roi addBetween(...) (lam lech size va cap phat nut moi); chi noi lai lien ket tai cho
    public void moveToFront(DNode n) {
        // TODO: thao n khoi hai hang xom cu va noi vao giua header va header.next (giu nguyen size, khong tao DNode moi)
    }

    public String forwardLine() {
        if (isEmpty()) {
            return "(empty)";
        }
        StringBuilder sb = new StringBuilder();
        for (DNode p = header.next; p != trailer; p = p.next) {
            if (sb.length() &gt; 0) {
                sb.append(' ');
            }
            sb.append(p.info.toString());
        }
        return sb.toString();
    }

    public String backwardLine() {
        if (isEmpty()) {
            return "(empty)";
        }
        StringBuilder sb = new StringBuilder();
        for (DNode p = trailer.prev; p != header; p = p.prev) {
            if (sb.length() &gt; 0) {
                sb.append(' ');
            }
            sb.append(p.info.toString());
        }
        return sb.toString();
    }
}
EOF

cat &gt; JavaListBench.java &lt;&lt;'EOF'
import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedList;
import java.util.List;

public class JavaListBench {
    // Nhiem vu 6a: duyet 1 luot bang for-each (Iterator), tra ve {sumFees, steps} trong O(n)
    public static long[] sumFeesForEach(List&lt;Device&gt; list) {
        // TODO: dung vong for-each cong don d.fee vao sum va tang steps++ moi phan tu
        return new long[] { 0L, 0L };
    }

    // Nhiem vu 6b — MA CO Y HONG: goi list.remove(d) ben trong for-each se nem ConcurrentModificationException
    public static int removeOverFee(LinkedList&lt;Device&gt; list, int maxFee) {
        int removed = 0;
        for (Device d : list) {
            if (d.fee &gt; maxFee) {
                list.remove(d);
                removed++;
            }
        }
        return removed;
    }

    // Nhiem vu 6c: xoa dung GIA TRI feeValue khoi ArrayList&lt;Integer&gt; (khong xoa nham theo chi so)
    public static boolean removeFeeValue(ArrayList&lt;Integer&gt; fees, int feeValue) {
        // TODO: xoa dung gia tri feeValue (can than remove(int) vs remove(Object))
        return false;
    }
}
EOF

cat &gt; KiemTra.java &lt;&lt;'EOF'
import java.io.IOException;
import java.util.ArrayList;
import java.util.ConcurrentModificationException;
import java.util.LinkedList;

public class KiemTra {
    private static int fails = 0;

    private static void check(String name, String got, String want) {
        boolean ok = want.equals(got);
        if (!ok) {
            fails++;
        }
        System.out.println((ok ? "PASS " : "FAIL ") + name
                + (ok ? "" : " | got=" + got + " | want=" + want));
    }

    private static void checkBool(String name, boolean cond) {
        if (!cond) {
            fails++;
        }
        System.out.println((cond ? "PASS " : "FAIL ") + name);
    }

    private static String codeOf(Node n) {
        return (n == null || n.info == null) ? "null" : n.info.code;
    }

    public static void main(String[] args) throws IOException {
        // 1. f1: addLastValid &amp; loadFromFile
        DeviceList t1 = new DeviceList();
        t1.loadFromFile("devices.in");
        check("T1 loadFromFile valid count", String.valueOf(t1.size()), "5");
        check("T1 loadFromFile order", t1.toLine(),
                "(UNO-01,ArduinoUno,150) (ESP-02,ESP32Dev,220) (OSC-04,MiniScope,480) (LOG-06,LogicAnalyzer,310) (PWR-08,BenchSupply,350)");
        check("T1 head and tail", codeOf(t1.head) + "/" + codeOf(t1.tail), "UNO-01/PWR-08");

        DeviceList t1Empty = new DeviceList();
        t1Empty.addLastValid("TMP-01", "Temp", 100);
        t1Empty.addLastValid("OK-01", "Zero", 0);
        checkBool("T1 all invalid leaves empty", t1Empty.isEmpty() &amp;&amp; t1Empty.tail == null);

        // 2. f2: removeByCode fixes (equals + tail + single node)
        DeviceList t2 = new DeviceList();
        t2.addLastRaw(new Device(new String("UNO-01"), "A", 100));
        t2.addLastRaw(new Device(new String("OSC-04"), "B", 200));
        t2.addLastRaw(new Device(new String("CAM-08"), "C", 300));
        checkBool("T2 remove middle by value (not ==)", t2.removeByCode("OSC-04"));
        checkBool("T2 remove tail updates tail",
                t2.removeByCode("CAM-08") &amp;&amp; "UNO-01".equals(codeOf(t2.tail)));
        t2.addLastRaw(new Device("NEW-09", "D", 400));
        check("T2 addLast after tail removal", t2.toLine(), "(UNO-01,A,100) (NEW-09,D,400)");
        checkBool("T2 remove head then last -&gt; both null",
                t2.removeByCode("UNO-01") &amp;&amp; t2.removeByCode("NEW-09") &amp;&amp; t2.head == null &amp;&amp; t2.tail == null);

        // 3. f3: insertAfterCode &amp; reverseFirstK
        DeviceList t3 = new DeviceList();
        t3.loadFromFile("devices.in");
        t3.insertAfterCode("ESP-02", new Device("GPS-10", "Neo6M", 190));
        t3.insertAfterCode("PWR-08", new Device("BAT-11", "LiPoPack", 120));
        check("T3 insertAfter tail updates tail", codeOf(t3.tail), "BAT-11");
        t3.reverseFirstK(3);
        String p3 = (t3.head != null &amp;&amp; t3.head.next != null &amp;&amp; t3.head.next.next != null)
                ? codeOf(t3.head) + "-&gt;" + codeOf(t3.head.next) + "-&gt;" + codeOf(t3.head.next.next)
                : "short";
        check("T3 reverseFirstK(3) prefix", p3, "GPS-10-&gt;ESP-02-&gt;UNO-01");
        check("T3 reverseFirstK(3) keeps tail", codeOf(t3.tail), "BAT-11");
        t3.reverseFirstK(99);
        check("T3 reverseFirstK(99) updates tail to old head", codeOf(t3.tail), "GPS-10");

        // 4. f4: hasCycle &amp; rotateRight
        DeviceList cyc = new DeviceList();
        cyc.addLastRaw(new Device("C1", "X", 10));
        cyc.addLastRaw(new Device("C2", "Y", 20));
        cyc.addLastRaw(new Device("C3", "Z", 30));
        checkBool("T4 hasCycle clean is false", !DeviceList.hasCycle(cyc.head));
        cyc.tail.next = cyc.head.next;
        checkBool("T4 hasCycle loop is true", DeviceList.hasCycle(cyc.head));
        cyc.tail.next = null;
        checkBool("T4 hasCycle null is false", !DeviceList.hasCycle(null));

        DeviceList rot = new DeviceList();
        rot.addLastRaw(new Device("A-01", "X1", 100));
        rot.addLastRaw(new Device("A-02", "X2", 200));
        rot.addLastRaw(new Device("A-03", "X3", 300));
        Node origC = rot.tail;
        rot.addLastRaw(new Device("A-04", "X4", 400));
        Node origD = rot.tail;
        rot.addLastRaw(new Device("A-05", "X5", 500));
        rot.rotateRight(2);
        check("T4 rotateRight(2) head/tail", codeOf(rot.head) + "/" + codeOf(rot.tail), "A-04/A-03");
        checkBool("T4 rotateRight reuses original nodes (no new Node)", rot.head == origD &amp;&amp; rot.tail == origC);
        rot.rotateRight(7);
        check("T4 rotateRight(7) handles k &gt;= size", codeOf(rot.head) + "/" + codeOf(rot.tail), "A-02/A-01");

        // 5. f5: DoublySentinelList &amp; CircularRoster
        DoublySentinelList dl = new DoublySentinelList();
        DoublySentinelList.DNode d1 = dl.addLast(new Device("UNO-01", "A", 150));
        DoublySentinelList.DNode d2 = dl.addLast(new Device("ESP-02", "B", 220));
        DoublySentinelList.DNode d3 = dl.addLast(new Device("OSC-04", "C", 480));
        dl.moveToFront(d2);
        check("T5 doubly moveToFront forward", dl.forwardLine(), "(ESP-02,B,220) (UNO-01,A,150) (OSC-04,C,480)");
        check("T5 doubly moveToFront backward", dl.backwardLine(), "(OSC-04,C,480) (UNO-01,A,150) (ESP-02,B,220)");
        checkBool("T5 doubly moveToFront keeps same DNode &amp; size",
                d2 != null &amp;&amp; dl.header.next == d2 &amp;&amp; dl.size() == 3);
        boolean invOk = (d1 != null &amp;&amp; d3 != null);
        for (DoublySentinelList.DNode p = dl.header; invOk &amp;&amp; p != dl.trailer; p = p.next) {
            if (p.next == null || p.next.prev != p) {
                invOk = false;
            }
        }
        checkBool("T5 doubly invariant p.next.prev == p", invOk);
        Device lastRem = dl.removeLast();
        check("T5 doubly removeLast", lastRem == null ? "null" : lastRem.code, "OSC-04");

        CircularRoster cr = new CircularRoster();
        cr.addLast("An", 2);
        cr.addLast("Binh", 1);
        check("T5 circular first is tail.next", cr.first() == null ? "null" : cr.first().student, "An");
        cr.rotate();
        check("T5 circular rotate moves Binh to front", cr.first() == null ? "null" : cr.first().student, "Binh");
        CircularRoster.RNode r1 = cr.removeFirst();
        check("T5 circular removeFirst removes Binh", r1 == null ? "null" : r1.student, "Binh");
        CircularRoster.RNode r2 = cr.removeFirst();
        check("T5 circular removeFirst last -&gt; empty",
                (r2 == null ? "null" : r2.student) + "/" + cr.isEmpty(), "An/true");

        // 6. f6: JavaListBench
        LinkedList&lt;Device&gt; jl = new LinkedList&lt;Device&gt;();
        jl.add(new Device("U1", "A", 150));
        jl.add(new Device("U2", "B", 480));
        jl.add(new Device("U3", "C", 220));
        jl.add(new Device("U4", "D", 350));
        long[] stats = JavaListBench.sumFeesForEach(jl);
        check("T6 sumFeesForEach sum and steps", stats[0] + "/" + stats[1], "1200/4");
        String remRes;
        try {
            int rem = JavaListBench.removeOverFee(jl, 300);
            remRes = rem + "/" + jl.size();
        } catch (ConcurrentModificationException e) {
            remRes = "CME";
        }
        check("T6 removeOverFee iterator safe", remRes, "2/2");

        ArrayList&lt;Integer&gt; arr = new ArrayList&lt;Integer&gt;();
        arr.add(10);
        arr.add(2);
        arr.add(30);
        checkBool("T6 removeFeeValue removes value 2 not index 2",
                JavaListBench.removeFeeValue(arr, 2) &amp;&amp; arr.size() == 2 &amp;&amp; arr.get(0) == 10 &amp;&amp; arr.get(1) == 30);

        System.out.println(fails == 0 ? "ALL TESTS PASSED" : fails + " TEST(S) FAILED");
    }
}
EOF

cat &gt; Main.java &lt;&lt;'EOF'
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.ConcurrentModificationException;
import java.util.LinkedList;
import java.util.List;
import java.util.Scanner;

public class Main {
    private static void writeLines(String filename, List&lt;String&gt; lines) throws IOException {
        PrintWriter pw = new PrintWriter(
                new OutputStreamWriter(new FileOutputStream(filename), "UTF-8"));
        try {
            for (String line : lines) {
                pw.println(line);
            }
        } finally {
            pw.close();
        }
    }

    public static void f1() throws IOException {
        DeviceList list = new DeviceList();
        list.loadFromFile("devices.in");
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        out.add(list.toLine());
        String headStr = (list.head == null) ? "null" : list.head.info.code;
        String tailStr = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("head=" + headStr + " | tail=" + tailStr + " | count=" + list.size());
        writeLines("f1.txt", out);
        System.out.println("[f1] -&gt; f1.txt (" + list.size() + " devices)");
    }

    public static void f2() throws IOException {
        DeviceList list = new DeviceList();
        list.addLastRaw(new Device(new String("UNO-01"), "ArduinoUno", 150));
        list.addLastRaw(new Device(new String("OSC-04"), "MiniScope", 480));
        list.addLastRaw(new Device("CAM-08", "DepthCam", 400));

        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        out.add("before: " + list.toLine());

        boolean removedMid = list.removeByCode("OSC-04");
        out.add("remove OSC-04 -&gt; " + removedMid + " | " + list.toLine());

        boolean removedTail = list.removeByCode("CAM-08");
        String tailAfter = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("remove CAM-08 -&gt; " + removedTail + " | " + list.toLine() + " | tail=" + tailAfter);

        list.addLastRaw(new Device("NEW-09", "ThermalCam", 520));
        String tailFinal = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("after addLast NEW-09: " + list.toLine() + " | tail=" + tailFinal);

        DeviceList one = new DeviceList();
        one.addLastRaw(new Device("SOL-01", "SolderStation", 180));
        one.removeByCode("SOL-01");
        out.add("single-node deleted -&gt; headNull=" + (one.head == null) + ", tailNull=" + (one.tail == null));

        writeLines("f2.txt", out);
        System.out.println("[f2] -&gt; f2.txt");
    }

    public static void f3() throws IOException {
        DeviceList list = new DeviceList();
        list.loadFromFile("devices.in");
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        out.add("loaded: " + list.toLine());

        list.insertAfterCode("ESP-02", new Device("GPS-10", "Neo6M", 190));
        list.insertAfterCode("PWR-08", new Device("BAT-11", "LiPoPack", 120));
        String tailAfterIns = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("after insertAfterCode: " + list.toLine() + " | tail=" + tailAfterIns);

        list.reverseFirstK(3);
        String headStr = (list.head == null) ? "null" : list.head.info.code;
        String tailStr = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("after reverseFirstK(3): " + list.toLine());
        out.add("head=" + headStr + " | tail=" + tailStr);

        list.reverseFirstK(99);
        String headAll = (list.head == null) ? "null" : list.head.info.code;
        String tailAll = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("after reverseFirstK(99): " + list.toLine());
        out.add("all head=" + headAll + " | tail=" + tailAll);

        writeLines("f3.txt", out);
        System.out.println("[f3] -&gt; f3.txt");
    }

    public static void f4() throws IOException {
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();

        DeviceList clean = new DeviceList();
        clean.addLastRaw(new Device("A-01", "MeterA", 100));
        clean.addLastRaw(new Device("A-02", "MeterB", 200));
        clean.addLastRaw(new Device("A-03", "MeterC", 300));
        out.add("clean hasCycle=" + DeviceList.hasCycle(clean.head));

        // Co y tao chu trinh: tail tro nguoc ve nut thu hai
        clean.tail.next = clean.head.next;
        out.add("corrupted hasCycle=" + DeviceList.hasCycle(clean.head));
        clean.tail.next = null;

        DeviceList queue = new DeviceList();
        queue.addLastRaw(new Device("A-01", "CableKit", 120));
        queue.addLastRaw(new Device("A-02", "SensorPack", 250));
        queue.addLastRaw(new Device("A-03", "LogicPod", 310));
        queue.addLastRaw(new Device("A-04", "PowerLab", 390));
        queue.addLastRaw(new Device("A-05", "ScopePro", 480));
        out.add("before rotate: " + queue.toLine());

        queue.rotateRight(2);
        String h1 = (queue.head == null) ? "null" : queue.head.info.code;
        String t1 = (queue.tail == null) ? "null" : queue.tail.info.code;
        out.add("after rotateRight(2): " + queue.toLine() + " | head=" + h1 + " | tail=" + t1);

        queue.rotateRight(7);
        String h2 = (queue.head == null) ? "null" : queue.head.info.code;
        String t2 = (queue.tail == null) ? "null" : queue.tail.info.code;
        out.add("after rotateRight(7): " + queue.toLine() + " | head=" + h2 + " | tail=" + t2);

        writeLines("f4.txt", out);
        System.out.println("[f4] -&gt; f4.txt");
    }

    public static void f5() throws IOException {
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();

        DoublySentinelList recent = new DoublySentinelList();
        DoublySentinelList.DNode n1 = recent.addLast(new Device("UNO-01", "ArduinoUno", 150));
        DoublySentinelList.DNode n2 = recent.addLast(new Device("ESP-02", "ESP32Dev", 220));
        DoublySentinelList.DNode n3 = recent.addLast(new Device("OSC-04", "MiniScope", 480));
        recent.addFirst(new Device("LOG-06", "LogicAnalyzer", 310));
        recent.moveToFront(n2);
        Device dropped = recent.removeLast();

        out.add("doubly forward: " + recent.forwardLine());
        out.add("doubly backward: " + recent.backwardLine());
        out.add("removedLast=" + (dropped == null ? "null" : dropped.toString())
                + " | keptFirstRef=" + (n1 != null) + " | size=" + recent.size());

        CircularRoster roster = new CircularRoster();
        roster.addLast("An", 3);
        roster.addLast("Binh", 1);
        roster.addLast("Chi", 2);
        StringBuilder trace = new StringBuilder();
        int step = 0;
        while (!roster.isEmpty() &amp;&amp; step &lt; 20) {
            CircularRoster.RNode cur = roster.first();
            cur.slotsLeft--;
            step++;
            if (trace.length() &gt; 0) {
                trace.append(" -&gt; ");
            }
            trace.append(cur.student).append("(").append(cur.slotsLeft).append(")");
            if (cur.slotsLeft == 0) {
                roster.removeFirst();
            } else {
                roster.rotate();
            }
        }
        out.add("roster trace: " + (trace.length() == 0 ? "(empty)" : trace.toString()));
        out.add("roster done: isEmpty=" + roster.isEmpty() + " | steps=" + step);

        writeLines("f5.txt", out);
        System.out.println("[f5] -&gt; f5.txt");
    }

    public static void f6() throws IOException {
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();

        DeviceList demo = new DeviceList();
        LinkedList&lt;Device&gt; jdkList = new LinkedList&lt;Device&gt;();
        for (int i = 1; i &lt;= 500; i++) {
            Device d = new Device("D-" + i, "Unit" + i, (i % 5 + 1) * 100);
            demo.addLastRaw(d);
            jdkList.add(d);
        }

        long indexedHops = 0L;
        for (int i = 0; i &lt; 500; i++) {
            indexedHops += demo.hopsToIndex(i);
        }
        long[] fastStats = JavaListBench.sumFeesForEach(jdkList);
        out.add("n=500 | singlyIndexedHops=" + indexedHops
                + " | singlePassSteps=" + fastStats[1] + " | sumFees=" + fastStats[0]);

        LinkedList&lt;Device&gt; sample = new LinkedList&lt;Device&gt;();
        sample.add(new Device("UNO-01", "ArduinoUno", 150));
        sample.add(new Device("OSC-04", "MiniScope", 480));
        sample.add(new Device("ESP-02", "ESP32Dev", 220));
        sample.add(new Device("PWR-08", "BenchSupply", 350));
        try {
            int removed = JavaListBench.removeOverFee(sample, 300);
            out.add("removeOverFee(&gt;300): removed=" + removed + " | left=" + sample);
        } catch (ConcurrentModificationException e) {
            out.add("removeOverFee(&gt;300): ERROR " + e.getClass().getSimpleName());
        }

        ArrayList&lt;Integer&gt; fees = new ArrayList&lt;Integer&gt;();
        fees.add(10);
        fees.add(2);
        fees.add(30);
        fees.add(20);
        boolean ok = JavaListBench.removeFeeValue(fees, 2);
        out.add("removeFeeValue(2): removed=" + ok + " | fees=" + fees);

        writeLines("f6.txt", out);
        System.out.println("[f6] -&gt; f6.txt");
    }

    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        while (true) {
            System.out.println("=== LabFlow Ch1 PE Menu ===");
            System.out.println("1. f1 (load valid)  2. f2 (fix removeByCode)  3. f3 (insertAfter + reverseFirstK)");
            System.out.println("4. f4 (cycle + rotateRight)  5. f5 (doubly sentinel + circular)  6. f6 (Java List API)");
            System.out.println("7. Run all f1..f6  0. Exit");
            System.out.print("Choice: ");
            if (!sc.hasNextLine()) {
                break;
            }
            String raw = sc.nextLine().trim();
            if (raw.isEmpty()) {
                continue;
            }
            int choice;
            try {
                choice = Integer.parseInt(raw);
            } catch (NumberFormatException e) {
                System.out.println("Invalid choice.");
                continue;
            }
            switch (choice) {
                case 1: f1(); break;
                case 2: f2(); break;
                case 3: f3(); break;
                case 4: f4(); break;
                case 5: f5(); break;
                case 6: f6(); break;
                case 7:
                    f1(); f2(); f3(); f4(); f5(); f6();
                    break;
                case 0:
                    System.out.println("Bye.");
                    return;
                default:
                    System.out.println("Unknown option: " + choice);
                    break;
            }
        }
    }
}
EOF

cat &gt; Node.java &lt;&lt;'EOF'
public class Node {
    public Device info;
    public Node next;

    public Node(Device info, Node next) {
        this.info = info;
        this.next = next;
    }
}
EOF

cat &gt; devices.in &lt;&lt;'EOF'
UNO-01 ArduinoUno 150
TMP-99 TestCable 50
ESP-02 ESP32Dev 220
RPI-03 RasPi4 0
OSC-04 MiniScope 480
SEN-05 DHT22Kit -10
LOG-06 LogicAnalyzer 310
TMP-07 DummyProbe 90
PWR-08 BenchSupply 350
EOF</code></pre>



<p><strong>Tệp dữ liệu đầu vào <code>devices.in</code></strong> (giữ đuôi <code>.in</code>, đặt cùng thư mục với các tệp <code>.java</code>):</p>
<pre><code class="language-text">UNO-01 ArduinoUno 150
TMP-99 TestCable 50
ESP-02 ESP32Dev 220
RPI-03 RasPi4 0
OSC-04 MiniScope 480
SEN-05 DHT22Kit -10
LOG-06 LogicAnalyzer 310
TMP-07 DummyProbe 90
PWR-08 BenchSupply 350</code></pre>

<p><strong>Các tệp lõi khởi đầu (<code>Device.java</code>, <code>Node.java</code> và <code>DeviceList.java</code>):</strong></p>
<pre><code class="language-java">// --- Device.java ---
public class Device {
    public String code;
    public String name;
    public int fee;

    public Device(String code, String name, int fee) {
        this.code = code;
        this.name = name;
        this.fee = fee;
    }

    @Override
    public String toString() {
        return "(" + code + "," + name + "," + fee + ")";
    }
}

// --- Node.java ---
public class Node {
    public Device info;
    public Node next;

    public Node(Device info, Node next) {
        this.info = info;
        this.next = next;
    }
}

// --- DeviceList.java (khung khoi dau co TODO va ham removeByCode co y hong) ---
import java.io.BufferedReader;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStreamReader;

public class DeviceList {
    public Node head;
    public Node tail;

    public boolean isEmpty() { return head == null; }
    public void clear() { head = null; tail = null; }

    public int size() {
        int n = 0;
        for (Node p = head; p != null; p = p.next) n++;
        return n;
    }

    public String toLine() {
        if (isEmpty()) return "(empty)";
        StringBuilder sb = new StringBuilder();
        for (Node p = head; p != null; p = p.next) {
            if (sb.length() &gt; 0) sb.append(' ');
            sb.append(p.info.toString());
        }
        return sb.toString();
    }

    public void loadFromFile(String path) throws IOException {
        clear();
        BufferedReader br = new BufferedReader(
                new InputStreamReader(new FileInputStream(path), "UTF-8"));
        try {
            String line;
            while ((line = br.readLine()) != null) {
                line = line.trim();
                if (line.isEmpty()) continue;
                String[] parts = line.split("&#92;&#92;s+");
                if (parts.length &lt; 3) continue;
                addLastValid(parts[0], parts[1], Integer.parseInt(parts[2]));
            }
        } finally {
            br.close();
        }
    }

    public void addLastRaw(Device d) {
        Node q = new Node(d, null);
        if (isEmpty()) { head = tail = q; }
        else { tail.next = q; tail = q; }
    }

    // Nhiem vu 1: chi them vao cuoi khi fee &gt; 0 va code KHONG bat dau bang "TMP"
    public void addLastValid(String code, String name, int fee) {
        // TODO
    }

    // Nhiem vu 2 (CO Y HONG): sua 2 loi am tham trong ham xoa nay
    public boolean removeByCode(String code) {
        if (isEmpty() || code == null) return false;
        if (head.info.code == code) {
            head = head.next;
            return true;
        }
        Node prev = head;
        Node cur = head.next;
        while (cur != null) {
            if (cur.info.code == code) {
                prev.next = cur.next;
                return true;
            }
            prev = cur;
            cur = cur.next;
        }
        return false;
    }

    // Nhiem vu 3a: chen x ngay sau nut co ma targetCode (khong thay thi them vao cuoi)
    public void insertAfterCode(String targetCode, Device x) {
        // TODO
    }

    // Nhiem vu 3b: dao nguoc k nut dau tien tai cho, O(min(k, n)) thoi gian, O(1) bo nho phu
    public void reverseFirstK(int k) {
        // TODO
    }

    // Nhiem vu 4a: phat hien chu trinh bang thuat toan Floyd (rua va tho)
    public static boolean hasCycle(Node start) {
        // TODO
        return false;
    }

    // Nhiem vu 4b: xoay danh sach sang phai k buoc tai cho, O(n) thoi gian, O(1) bo nho (tai su dung nut goc)
    public void rotateRight(int k) {
        // TODO
    }

    public int hopsToIndex(int index) {
        int hops = 0;
        Node p = head;
        while (p != null &amp;&amp; hops &lt; index) { p = p.next; hops++; }
        return hops;
    }
}</code></pre>

<p><strong>Các tệp khởi đầu cho Nhiệm vụ 5 và Nhiệm vụ 6 (<code>DoublySentinelList.java</code>, <code>CircularRoster.java</code>, <code>JavaListBench.java</code>):</strong></p>
<pre><code class="language-java">// --- DoublySentinelList.java ---
public class DoublySentinelList {
    public static class DNode {
        public Device info;
        public DNode prev, next;
        public DNode(Device info, DNode prev, DNode next) {
            this.info = info; this.prev = prev; this.next = next;
        }
    }
    public final DNode header;
    public final DNode trailer;
    private int size;

    public DoublySentinelList() {
        header = new DNode(null, null, null);
        trailer = new DNode(null, header, null);
        header.next = trailer;
        size = 0;
    }
    public int size() { return size; }
    public boolean isEmpty() { return size == 0; }
    public DNode addBetween(Device x, DNode p, DNode s) { /* TODO */ return null; }
    public DNode addFirst(Device x) { return addBetween(x, header, header.next); }
    public DNode addLast(Device x) { return addBetween(x, trailer.prev, trailer); }
    public Device remove(DNode n) { /* TODO */ return null; }
    public Device removeLast() { return isEmpty() ? null : remove(trailer.prev); }
    public void moveToFront(DNode n) { /* TODO: doi lien ket tai cho, giu nguyen size, KHONG goi remove()+addBetween() */ }
    public String forwardLine() {
        if (isEmpty()) return "(empty)";
        StringBuilder sb = new StringBuilder();
        for (DNode p = header.next; p != trailer; p = p.next) {
            if (sb.length() &gt; 0) sb.append(' ');
            sb.append(p.info.toString());
        }
        return sb.toString();
    }
    public String backwardLine() {
        if (isEmpty()) return "(empty)";
        StringBuilder sb = new StringBuilder();
        for (DNode p = trailer.prev; p != header; p = p.prev) {
            if (sb.length() &gt; 0) sb.append(' ');
            sb.append(p.info.toString());
        }
        return sb.toString();
    }
}

// --- CircularRoster.java (addLast co san; rotate la TODO; removeFirst CO Y HONG) ---
public class CircularRoster {
    public static class RNode {
        public String student;
        public int slotsLeft;
        public RNode next;
        public RNode(String student, int slotsLeft) {
            this.student = student; this.slotsLeft = slotsLeft;
        }
    }
    public RNode tail;
    private int size;

    public boolean isEmpty() { return tail == null; }
    public int size() { return size; }

    public void addLast(String student, int slotsLeft) {
        RNode q = new RNode(student, slotsLeft);
        if (tail == null) {
            q.next = q;
            tail = q;
        } else {
            q.next = tail.next;
            tail.next = q;
            tail = q;
        }
        size++;
    }

    public RNode first() { return isEmpty() ? null : tail.next; }
    public void rotate() { /* TODO: O(1) doi tail = tail.next */ }

    // Nhiem vu 5b (CO Y HONG): thieu nhanh vong 1 nut (head == tail) -&gt; lap vo han
    public RNode removeFirst() {
        if (tail == null) return null;
        RNode head = tail.next;
        tail.next = head.next;
        size--;
        return head;
    }
}

// --- JavaListBench.java ---
import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedList;
import java.util.List;

public class JavaListBench {
    // Nhiem vu 6a: duyet 1 luot bang for-each (Iterator), tra ve {sumFees, steps} trong O(n)
    public static long[] sumFeesForEach(List&lt;Device&gt; list) {
        // TODO: cong don d.fee vao sum va tang steps++ moi phan tu
        return new long[] { 0L, 0L };
    }

    // CO Y HONG: nem ConcurrentModificationException
    public static int removeOverFee(LinkedList&lt;Device&gt; list, int maxFee) {
        int removed = 0;
        for (Device d : list) {
            if (d.fee &gt; maxFee) {
                list.remove(d);
                removed++;
            }
        }
        return removed;
    }

    public static boolean removeFeeValue(ArrayList&lt;Integer&gt; fees, int feeValue) {
        // TODO: xoa dung gia tri feeValue, khong xoa nham vi tri feeValue
        return false;
    }
}</code></pre>

<p><strong>Tệp chạy chính <code>Main.java</code></strong> (không sửa tên tệp đầu ra hay định dạng dòng in — giống quy tắc giữ nguyên phần khung cho sẵn trong đề PE):</p>
<pre><code class="language-java">import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.ConcurrentModificationException;
import java.util.LinkedList;
import java.util.List;
import java.util.Scanner;

public class Main {
    private static void writeLines(String filename, List&lt;String&gt; lines) throws IOException {
        PrintWriter pw = new PrintWriter(
                new OutputStreamWriter(new FileOutputStream(filename), "UTF-8"));
        try {
            for (String line : lines) pw.println(line);
        } finally {
            pw.close();
        }
    }

    public static void f1() throws IOException {
        DeviceList list = new DeviceList();
        list.loadFromFile("devices.in");
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        out.add(list.toLine());
        String headStr = (list.head == null) ? "null" : list.head.info.code;
        String tailStr = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("head=" + headStr + " | tail=" + tailStr + " | count=" + list.size());
        writeLines("f1.txt", out);
        System.out.println("[f1] -&gt; f1.txt (" + list.size() + " devices)");
    }

    public static void f2() throws IOException {
        DeviceList list = new DeviceList();
        list.addLastRaw(new Device(new String("UNO-01"), "ArduinoUno", 150));
        list.addLastRaw(new Device(new String("OSC-04"), "MiniScope", 480));
        list.addLastRaw(new Device("CAM-08", "DepthCam", 400));
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        out.add("before: " + list.toLine());
        boolean removedMid = list.removeByCode("OSC-04");
        out.add("remove OSC-04 -&gt; " + removedMid + " | " + list.toLine());
        boolean removedTail = list.removeByCode("CAM-08");
        String tailAfter = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("remove CAM-08 -&gt; " + removedTail + " | " + list.toLine() + " | tail=" + tailAfter);
        list.addLastRaw(new Device("NEW-09", "ThermalCam", 520));
        String tailFinal = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("after addLast NEW-09: " + list.toLine() + " | tail=" + tailFinal);
        DeviceList one = new DeviceList();
        one.addLastRaw(new Device("SOL-01", "SolderStation", 180));
        one.removeByCode("SOL-01");
        out.add("single-node deleted -&gt; headNull=" + (one.head == null) + ", tailNull=" + (one.tail == null));
        writeLines("f2.txt", out);
        System.out.println("[f2] -&gt; f2.txt");
    }

    public static void f3() throws IOException {
        DeviceList list = new DeviceList();
        list.loadFromFile("devices.in");
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        out.add("loaded: " + list.toLine());
        list.insertAfterCode("ESP-02", new Device("GPS-10", "Neo6M", 190));
        list.insertAfterCode("PWR-08", new Device("BAT-11", "LiPoPack", 120));
        String tailAfterIns = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("after insertAfterCode: " + list.toLine() + " | tail=" + tailAfterIns);
        list.reverseFirstK(3);
        String headStr = (list.head == null) ? "null" : list.head.info.code;
        String tailStr = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("after reverseFirstK(3): " + list.toLine());
        out.add("head=" + headStr + " | tail=" + tailStr);
        list.reverseFirstK(99);
        String headAll = (list.head == null) ? "null" : list.head.info.code;
        String tailAll = (list.tail == null) ? "null" : list.tail.info.code;
        out.add("after reverseFirstK(99): " + list.toLine());
        out.add("all head=" + headAll + " | tail=" + tailAll);
        writeLines("f3.txt", out);
        System.out.println("[f3] -&gt; f3.txt");
    }

    public static void f4() throws IOException {
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        DeviceList clean = new DeviceList();
        clean.addLastRaw(new Device("A-01", "MeterA", 100));
        clean.addLastRaw(new Device("A-02", "MeterB", 200));
        clean.addLastRaw(new Device("A-03", "MeterC", 300));
        out.add("clean hasCycle=" + DeviceList.hasCycle(clean.head));
        clean.tail.next = clean.head.next;
        out.add("corrupted hasCycle=" + DeviceList.hasCycle(clean.head));
        clean.tail.next = null;
        DeviceList queue = new DeviceList();
        queue.addLastRaw(new Device("A-01", "CableKit", 120));
        queue.addLastRaw(new Device("A-02", "SensorPack", 250));
        queue.addLastRaw(new Device("A-03", "LogicPod", 310));
        queue.addLastRaw(new Device("A-04", "PowerLab", 390));
        queue.addLastRaw(new Device("A-05", "ScopePro", 480));
        out.add("before rotate: " + queue.toLine());
        queue.rotateRight(2);
        String h1 = (queue.head == null) ? "null" : queue.head.info.code;
        String t1 = (queue.tail == null) ? "null" : queue.tail.info.code;
        out.add("after rotateRight(2): " + queue.toLine() + " | head=" + h1 + " | tail=" + t1);
        queue.rotateRight(7);
        String h2 = (queue.head == null) ? "null" : queue.head.info.code;
        String t2 = (queue.tail == null) ? "null" : queue.tail.info.code;
        out.add("after rotateRight(7): " + queue.toLine() + " | head=" + h2 + " | tail=" + t2);
        writeLines("f4.txt", out);
        System.out.println("[f4] -&gt; f4.txt");
    }

    public static void f5() throws IOException {
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        DoublySentinelList recent = new DoublySentinelList();
        DoublySentinelList.DNode n1 = recent.addLast(new Device("UNO-01", "ArduinoUno", 150));
        DoublySentinelList.DNode n2 = recent.addLast(new Device("ESP-02", "ESP32Dev", 220));
        DoublySentinelList.DNode n3 = recent.addLast(new Device("OSC-04", "MiniScope", 480));
        recent.addFirst(new Device("LOG-06", "LogicAnalyzer", 310));
        recent.moveToFront(n2);
        Device dropped = recent.removeLast();
        out.add("doubly forward: " + recent.forwardLine());
        out.add("doubly backward: " + recent.backwardLine());
        out.add("removedLast=" + (dropped == null ? "null" : dropped.toString())
                + " | keptFirstRef=" + (n1 != null) + " | size=" + recent.size());
        CircularRoster roster = new CircularRoster();
        roster.addLast("An", 3);
        roster.addLast("Binh", 1);
        roster.addLast("Chi", 2);
        StringBuilder trace = new StringBuilder();
        int step = 0;
        while (!roster.isEmpty() &amp;&amp; step &lt; 20) {
            CircularRoster.RNode cur = roster.first();
            cur.slotsLeft--;
            step++;
            if (trace.length() &gt; 0) trace.append(" -&gt; ");
            trace.append(cur.student).append("(").append(cur.slotsLeft).append(")");
            if (cur.slotsLeft == 0) roster.removeFirst();
            else roster.rotate();
        }
        out.add("roster trace: " + (trace.length() == 0 ? "(empty)" : trace.toString()));
        out.add("roster done: isEmpty=" + roster.isEmpty() + " | steps=" + step);
        writeLines("f5.txt", out);
        System.out.println("[f5] -&gt; f5.txt");
    }

    public static void f6() throws IOException {
        List&lt;String&gt; out = new ArrayList&lt;String&gt;();
        DeviceList demo = new DeviceList();
        LinkedList&lt;Device&gt; jdkList = new LinkedList&lt;Device&gt;();
        for (int i = 1; i &lt;= 500; i++) {
            Device d = new Device("D-" + i, "Unit" + i, (i % 5 + 1) * 100);
            demo.addLastRaw(d);
            jdkList.add(d);
        }
        long indexedHops = 0L;
        for (int i = 0; i &lt; 500; i++) indexedHops += demo.hopsToIndex(i);
        long[] fastStats = JavaListBench.sumFeesForEach(jdkList);
        out.add("n=500 | singlyIndexedHops=" + indexedHops
                + " | singlePassSteps=" + fastStats[1] + " | sumFees=" + fastStats[0]);
        LinkedList&lt;Device&gt; sample = new LinkedList&lt;Device&gt;();
        sample.add(new Device("UNO-01", "ArduinoUno", 150));
        sample.add(new Device("OSC-04", "MiniScope", 480));
        sample.add(new Device("ESP-02", "ESP32Dev", 220));
        sample.add(new Device("PWR-08", "BenchSupply", 350));
        try {
            int removed = JavaListBench.removeOverFee(sample, 300);
            out.add("removeOverFee(&gt;300): removed=" + removed + " | left=" + sample);
        } catch (ConcurrentModificationException e) {
            out.add("removeOverFee(&gt;300): ERROR " + e.getClass().getSimpleName());
        }
        ArrayList&lt;Integer&gt; fees = new ArrayList&lt;Integer&gt;();
        fees.add(10); fees.add(2); fees.add(30); fees.add(20);
        boolean ok = JavaListBench.removeFeeValue(fees, 2);
        out.add("removeFeeValue(2): removed=" + ok + " | fees=" + fees);
        writeLines("f6.txt", out);
        System.out.println("[f6] -&gt; f6.txt");
    }

    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        while (true) {
            System.out.println("=== LabFlow Ch1 PE Menu ===");
            System.out.println("1. f1 (load valid)  2. f2 (fix removeByCode)  3. f3 (insertAfter + reverseFirstK)");
            System.out.println("4. f4 (cycle + rotateRight)  5. f5 (doubly sentinel + circular)  6. f6 (Java List API)");
            System.out.println("7. Run all f1..f6  0. Exit");
            System.out.print("Choice: ");
            if (!sc.hasNextLine()) break;
            String raw = sc.nextLine().trim();
            if (raw.isEmpty()) continue;
            int choice;
            try { choice = Integer.parseInt(raw); }
            catch (NumberFormatException e) { System.out.println("Invalid choice."); continue; }
            switch (choice) {
                case 1: f1(); break;
                case 2: f2(); break;
                case 3: f3(); break;
                case 4: f4(); break;
                case 5: f5(); break;
                case 6: f6(); break;
                case 7: f1(); f2(); f3(); f4(); f5(); f6(); break;
                case 0: System.out.println("Bye."); return;
                default: System.out.println("Unknown option: " + choice); break;
            }
        }
    }
}</code></pre>

<p><strong>Bộ tự chấm tự động khởi đầu <code>KiemTra.java</code></strong> (lưu cùng thư mục ngay từ đầu — bạn có thể chạy <code>java KiemTra</code> sau mỗi nhiệm vụ mà không cần mở lời giải tham khảo):</p>
<pre><code class="language-java">import java.io.IOException;
import java.util.ArrayList;
import java.util.ConcurrentModificationException;
import java.util.LinkedList;

public class KiemTra {
    private static int fails = 0;

    private static void check(String name, String got, String want) {
        boolean ok = want.equals(got);
        if (!ok) fails++;
        System.out.println((ok ? "PASS " : "FAIL ") + name
                + (ok ? "" : " | got=" + got + " | want=" + want));
    }

    private static void checkBool(String name, boolean cond) {
        if (!cond) fails++;
        System.out.println((cond ? "PASS " : "FAIL ") + name);
    }

    private static String codeOf(Node n) {
        return (n == null || n.info == null) ? "null" : n.info.code;
    }

    public static void main(String[] args) throws IOException {
        // 1. f1: addLastValid &amp; loadFromFile
        DeviceList t1 = new DeviceList();
        t1.loadFromFile("devices.in");
        check("T1 loadFromFile valid count", String.valueOf(t1.size()), "5");
        check("T1 loadFromFile order", t1.toLine(),
                "(UNO-01,ArduinoUno,150) (ESP-02,ESP32Dev,220) (OSC-04,MiniScope,480) (LOG-06,LogicAnalyzer,310) (PWR-08,BenchSupply,350)");
        check("T1 head and tail", codeOf(t1.head) + "/" + codeOf(t1.tail), "UNO-01/PWR-08");
        DeviceList t1Empty = new DeviceList();
        t1Empty.addLastValid("TMP-01", "Temp", 100);
        t1Empty.addLastValid("OK-01", "Zero", 0);
        checkBool("T1 all invalid leaves empty", t1Empty.isEmpty() &amp;&amp; t1Empty.tail == null);

        // 2. f2: sua loi removeByCode
        DeviceList t2 = new DeviceList();
        t2.addLastRaw(new Device(new String("UNO-01"), "A", 100));
        t2.addLastRaw(new Device(new String("OSC-04"), "B", 200));
        t2.addLastRaw(new Device(new String("CAM-08"), "C", 300));
        checkBool("T2 remove middle by value (not ==)", t2.removeByCode("OSC-04"));
        checkBool("T2 remove tail updates tail", t2.removeByCode("CAM-08") &amp;&amp; "UNO-01".equals(codeOf(t2.tail)));
        t2.addLastRaw(new Device("NEW-09", "D", 400));
        check("T2 addLast after tail removal", t2.toLine(), "(UNO-01,A,100) (NEW-09,D,400)");
        checkBool("T2 remove head then last -&gt; both null",
                t2.removeByCode("UNO-01") &amp;&amp; t2.removeByCode("NEW-09") &amp;&amp; t2.head == null &amp;&amp; t2.tail == null);

        // 3. f3: insertAfterCode &amp; reverseFirstK
        DeviceList t3 = new DeviceList();
        t3.loadFromFile("devices.in");
        t3.insertAfterCode("ESP-02", new Device("GPS-10", "Neo6M", 190));
        t3.insertAfterCode("PWR-08", new Device("BAT-11", "LiPoPack", 120));
        check("T3 insertAfter tail updates tail", codeOf(t3.tail), "BAT-11");
        t3.reverseFirstK(3);
        String p3 = (t3.head != null &amp;&amp; t3.head.next != null &amp;&amp; t3.head.next.next != null)
                ? codeOf(t3.head) + "-&gt;" + codeOf(t3.head.next) + "-&gt;" + codeOf(t3.head.next.next) : "short";
        check("T3 reverseFirstK(3) prefix", p3, "GPS-10-&gt;ESP-02-&gt;UNO-01");
        check("T3 reverseFirstK(3) keeps tail", codeOf(t3.tail), "BAT-11");
        t3.reverseFirstK(99);
        check("T3 reverseFirstK(99) updates tail to old head", codeOf(t3.tail), "GPS-10");

        // 4. f4: hasCycle &amp; rotateRight
        DeviceList cyc = new DeviceList();
        cyc.addLastRaw(new Device("C1", "X", 10));
        cyc.addLastRaw(new Device("C2", "Y", 20));
        cyc.addLastRaw(new Device("C3", "Z", 30));
        checkBool("T4 hasCycle clean is false", !DeviceList.hasCycle(cyc.head));
        cyc.tail.next = cyc.head.next;
        checkBool("T4 hasCycle loop is true", DeviceList.hasCycle(cyc.head));
        cyc.tail.next = null;
        checkBool("T4 hasCycle null is false", !DeviceList.hasCycle(null));
        DeviceList rot = new DeviceList();
        rot.addLastRaw(new Device("A-01", "X1", 100));
        rot.addLastRaw(new Device("A-02", "X2", 200));
        rot.addLastRaw(new Device("A-03", "X3", 300));
        Node origC = rot.tail;
        rot.addLastRaw(new Device("A-04", "X4", 400));
        Node origD = rot.tail;
        rot.addLastRaw(new Device("A-05", "X5", 500));
        rot.rotateRight(2);
        check("T4 rotateRight(2) head/tail", codeOf(rot.head) + "/" + codeOf(rot.tail), "A-04/A-03");
        checkBool("T4 rotateRight reuses original nodes (no new Node)", rot.head == origD &amp;&amp; rot.tail == origC);
        rot.rotateRight(7);
        check("T4 rotateRight(7) handles k &gt;= size", codeOf(rot.head) + "/" + codeOf(rot.tail), "A-02/A-01");

        // 5. f5: DoublySentinelList &amp; CircularRoster
        DoublySentinelList dl = new DoublySentinelList();
        DoublySentinelList.DNode d1 = dl.addLast(new Device("UNO-01", "A", 150));
        DoublySentinelList.DNode d2 = dl.addLast(new Device("ESP-02", "B", 220));
        DoublySentinelList.DNode d3 = dl.addLast(new Device("OSC-04", "C", 480));
        dl.moveToFront(d2);
        check("T5 doubly moveToFront forward", dl.forwardLine(), "(ESP-02,B,220) (UNO-01,A,150) (OSC-04,C,480)");
        check("T5 doubly moveToFront backward", dl.backwardLine(), "(OSC-04,C,480) (UNO-01,A,150) (ESP-02,B,220)");
        checkBool("T5 doubly moveToFront keeps same DNode &amp; size", d2 != null &amp;&amp; dl.header.next == d2 &amp;&amp; dl.size() == 3);
        boolean invOk = (d1 != null &amp;&amp; d3 != null);
        for (DoublySentinelList.DNode p = dl.header; invOk &amp;&amp; p != dl.trailer; p = p.next) {
            if (p.next == null || p.next.prev != p) invOk = false;
        }
        checkBool("T5 doubly invariant p.next.prev == p", invOk);
        Device lastRem = dl.removeLast();
        check("T5 doubly removeLast", lastRem == null ? "null" : lastRem.code, "OSC-04");
        CircularRoster cr = new CircularRoster();
        cr.addLast("An", 2);
        cr.addLast("Binh", 1);
        check("T5 circular first is tail.next", cr.first() == null ? "null" : cr.first().student, "An");
        cr.rotate();
        check("T5 circular rotate moves Binh to front", cr.first() == null ? "null" : cr.first().student, "Binh");
        CircularRoster.RNode r1 = cr.removeFirst();
        check("T5 circular removeFirst removes Binh", r1 == null ? "null" : r1.student, "Binh");
        CircularRoster.RNode r2 = cr.removeFirst();
        check("T5 circular removeFirst last -&gt; empty",
                (r2 == null ? "null" : r2.student) + "/" + cr.isEmpty(), "An/true");

        // 6. f6: JavaListBench
        LinkedList&lt;Device&gt; jl = new LinkedList&lt;Device&gt;();
        jl.add(new Device("U1", "A", 150));
        jl.add(new Device("U2", "B", 480));
        jl.add(new Device("U3", "C", 220));
        jl.add(new Device("U4", "D", 350));
        long[] stats = JavaListBench.sumFeesForEach(jl);
        check("T6 sumFeesForEach sum and steps", stats[0] + "/" + stats[1], "1200/4");
        String remRes;
        try {
            int rem = JavaListBench.removeOverFee(jl, 300);
            remRes = rem + "/" + jl.size();
        } catch (ConcurrentModificationException e) {
            remRes = "CME";
        }
        check("T6 removeOverFee iterator safe", remRes, "2/2");
        ArrayList&lt;Integer&gt; arr = new ArrayList&lt;Integer&gt;();
        arr.add(10); arr.add(2); arr.add(30);
        checkBool("T6 removeFeeValue removes value 2 not index 2",
                JavaListBench.removeFeeValue(arr, 2) &amp;&amp; arr.size() == 2 &amp;&amp; arr.get(0) == 10 &amp;&amp; arr.get(1) == 30);

        System.out.println(fails == 0 ? "ALL TESTS PASSED" : fails + " TEST(S) FAILED");
    }
}</code></pre>

<p><strong>Kiểm tra khung khởi đầu biên dịch và chạy được</strong> trước khi sửa bất kỳ dòng nào. Dữ liệu gõ vào (gõ tay hoặc đưa qua ống <code>printf "7&#92;n0&#92;n" | java Main</code>):</p>
<pre><code class="language-text">7
0</code></pre>
<p>Khi đưa dữ liệu qua ống thì chữ gõ không hiện trên màn hình; bạn sẽ thấy khung khởi đầu chạy xong gọn gàng với <code>0 devices</code>:</p>
<div class="out">=== LabFlow Ch1 PE Menu ===
1. f1 (load valid)  2. f2 (fix removeByCode)  3. f3 (insertAfter + reverseFirstK)
4. f4 (cycle + rotateRight)  5. f5 (doubly sentinel + circular)  6. f6 (Java List API)
7. Run all f1..f6  0. Exit
Choice: [f1] -&gt; f1.txt (0 devices)
[f2] -&gt; f2.txt
[f3] -&gt; f3.txt
[f4] -&gt; f4.txt
[f5] -&gt; f5.txt
[f6] -&gt; f6.txt
=== LabFlow Ch1 PE Menu ===
1. f1 (load valid)  2. f2 (fix removeByCode)  3. f3 (insertAfter + reverseFirstK)
4. f4 (cycle + rotateRight)  5. f5 (doubly sentinel + circular)  6. f6 (Java List API)
7. Run all f1..f6  0. Exit
Choice: Bye.</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Lọc và nạp thiết bị LabFlow hợp lệ vào cuối danh sách (<code>f1</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Gần như mọi đề PE CSD201 đều mở màn bằng câu <code>f1</code> kiểm xem bạn có nối nút vào cuối danh sách liên kết đơn trong <code>O(1)</code> kèm điều kiện lọc và giữ đúng cả <code>head</code> lẫn <code>tail</code> không (ôn lại <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-slide-csd4-1">1.A Slide 8–10</a>, <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-mang">1.1 Mảng</a> và <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-linked-list">1.2 Danh sách liên kết</a>). Khác với chèn đầu mảng cố định phải dời <code>O(n)</code> phần tử, nối cuối có <code>tail</code> chỉ tốn hằng số phép gán.</p>
<p><strong>Việc phải làm:</strong> Cài đặt <code>addLastValid(String code, String name, int fee)</code> trong <code>DeviceList.java</code>. Bỏ qua mọi bản ghi có <code>code == null</code>, <code>fee &lt;= 0</code>, hoặc <code>code.startsWith("TMP")</code> (dây thử và đầu đo tạm nội bộ không nhập kho chính). Các thiết bị hợp lệ được nối vào cuối trong <code>O(1)</code>.</p>
<pre><code class="language-java">public void addLastValid(String code, String name, int fee) {
    // 1. Chan du lieu loi: code == null, fee &lt;= 0, hoac bat dau bang "TMP"
    // 2. Tao Node q = new Node(new Device(code, name, fee), null)
    // 3. Xu ly danh sach rong (head = tail = q) va khac rong (tail.next = q; tail = q)
}</code></pre>
<p>Chạy <code>javac *.java</code> rồi <code>java Main</code>, chọn <code>1</code> rồi <code>0</code>, mở <code>f1.txt</code> đối chiếu:</p>
<div class="out">(UNO-01,ArduinoUno,150) (ESP-02,ESP32Dev,220) (OSC-04,MiniScope,480) (LOG-06,LogicAnalyzer,310) (PWR-08,BenchSupply,350)
head=UNO-01 | tail=PWR-08 | count=5</div>
<p><strong>Đạt khi:</strong> <code>f1.txt</code> có đúng 5 thiết bị hợp lệ theo đúng thứ tự trong tệp, bỏ sạch <code>TMP-99</code>/<code>TMP-07</code> và các mục phí không dương (<code>RPI-03</code>, <code>SEN-05</code>), đồng thời <code>head=UNO-01 | tail=PWR-08 | count=5</code>.</p>

<h4>Nhiệm vụ 2 — Bắt lỗi sự cố: sửa hai lỗi âm thầm trong <code>removeByCode</code> (<code>f2</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Đọc triệu chứng để bắt lỗi con trỏ là kỹ năng số 1 cả trong phòng thi PE lẫn khi đi làm (ôn lại <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-slide-csd4-1">1.A Slide 12</a> và <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-linked-list">1.2 Danh sách liên kết</a>). Trước khi sửa bất cứ dòng nào trong <code>DeviceList.java</code>, hãy chạy lại <code>java Main</code>, chọn <code>2</code> rồi <code>0</code> (để <code>f2.txt</code> ghi đúng kết quả của khung chưa sửa) và mở <code>f2.txt</code>:</p>
<div class="out">before: (UNO-01,ArduinoUno,150) (OSC-04,MiniScope,480) (CAM-08,DepthCam,400)
remove OSC-04 -&gt; false | (UNO-01,ArduinoUno,150) (OSC-04,MiniScope,480) (CAM-08,DepthCam,400)
remove CAM-08 -&gt; true | (UNO-01,ArduinoUno,150) (OSC-04,MiniScope,480) | tail=CAM-08
after addLast NEW-09: (UNO-01,ArduinoUno,150) (OSC-04,MiniScope,480) | tail=NEW-09
single-node deleted -&gt; headNull=true, tailNull=false</div>
<p>Đọc kỹ từng dòng nhật ký lỗi trên — có tới ba hậu quả nghiêm trọng lộ rõ:</p>
<ol>
<li><code>remove OSC-04 -&gt; false</code> dù <code>OSC-04</code> đang đứng sờ sờ trong danh sách! Vì sao? Vì <code>Main</code> tạo <code>new String("OSC-04")</code> (y như chuỗi đọc từ tệp hay CSDL), còn hàm lỗi lại so sánh địa chỉ bằng <code>==</code> thay vì so sánh nội dung bằng <code>.equals(...)</code>.</li>
<li><code>remove CAM-08 -&gt; true ... | tail=CAM-08</code>: <code>CAM-08</code> đã bị gỡ khỏi <code>prev.next</code>, nhưng <code>tail</code> vẫn trỏ vào nút đã xoá! Thế là khi <code>addLastRaw("NEW-09")</code> chạy ngay sau đó, <code>NEW-09</code> bị nối vào nút "ma" <code>CAM-08</code> và <strong>bốc hơi</strong> khỏi danh sách duyệt từ <code>head</code>!</li>
<li><code>single-node deleted -&gt; headNull=true, tailNull=false</code>: xoá nút duy nhất chỉ đưa <code>head</code> về <code>null</code> mà bỏ quên <code>tail</code>.</li>
</ol>
<p><strong>Việc phải làm:</strong> Sửa <code>removeByCode(String code)</code> trong <code>DeviceList.java</code>: đổi sang so sánh bằng <code>code.equals(...)</code>, gán <code>tail = null</code> nếu xoá nút đầu làm danh sách rỗng, và gán <code>tail = prev</code> nếu nút bị xoá chính là <code>tail</code>. Biên dịch lại, chạy lựa chọn <code>2</code> và kiểm <code>f2.txt</code>:</p>
<div class="out">before: (UNO-01,ArduinoUno,150) (OSC-04,MiniScope,480) (CAM-08,DepthCam,400)
remove OSC-04 -&gt; true | (UNO-01,ArduinoUno,150) (CAM-08,DepthCam,400)
remove CAM-08 -&gt; true | (UNO-01,ArduinoUno,150) | tail=UNO-01
after addLast NEW-09: (UNO-01,ArduinoUno,150) (NEW-09,ThermalCam,520) | tail=NEW-09
single-node deleted -&gt; headNull=true, tailNull=true</div>
<p><strong>Đạt khi:</strong> <code>OSC-04</code> xoá được (<code>true</code>), xoá <code>CAM-08</code> kéo <code>tail</code> về <code>UNO-01</code>, thêm <code>NEW-09</code> hiện ngay trong danh sách, xoá danh sách 1 nút ra đúng <code>headNull=true, tailNull=true</code>, và cả 4 phép thử ở <code>KiemTra</code> T2 đều <code>PASS</code>.</p>

<h4>Nhiệm vụ 3 — Chèn sau một mã thiết bị và đảo ngược <code>k</code> nút đầu tại chỗ (<code>f3</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Câu giữa đề PE thường kết hợp chèn có điều kiện với thao tác biến đổi một đoạn danh sách tại chỗ — kiểm xem bạn có giữ nguyên vẹn cả <code>head</code> lẫn <code>tail</code> sau khi nối lại liên kết không (ôn lại <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-linked-list">1.2 Danh sách liên kết</a> và <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-luyen-tap-list">1.5 Bài 1: Đảo ngược tại chỗ</a>). Lưu ý rằng <code>reverseFirstK</code> ôn lại và mở rộng bài đảo toàn bộ danh sách ở Bài 1.5/1.6 sang đảo đúng đoạn đầu <code>k</code> nút — thêm bước nối phần đuôi chưa đảo (<code>oldFirst.next = cur</code>) và chỉ cập nhật <code>tail</code> khi <code>k &gt;= size</code>.</p>
<p><strong>Việc phải làm:</strong> Cài hai phương thức trong <code>DeviceList.java</code>:</p>
<ol>
<li><code>insertAfterCode(String targetCode, Device x)</code> — tìm nút đầu tiên có mã bằng <code>targetCode</code> rồi chèn <code>x</code> ngay sau nó (nếu nút đó là <code>tail</code> thì cập nhật <code>tail</code>). Nếu danh sách rỗng hoặc không thấy <code>targetCode</code> thì thêm <code>x</code> vào cuối. Độ phức tạp: <code>O(n)</code>.</li>
<li><code>reverseFirstK(int k)</code> — chỉ đảo ngược <code>k</code> nút đầu tiên tại chỗ (in-place) bằng ba con trỏ (<code>prev</code>, <code>cur</code>, <code>nxt</code>) trong <code>O(min(k, n))</code> thời gian và <code>O(1)</code> bộ nhớ phụ. Lưu lại <code>head</code> cũ (<code>oldFirst</code>): mỗi bước lưu <code>nxt = cur.next</code> trước khi quay <code>cur.next = prev</code>; xong vòng lặp, gán <code>oldFirst.next = cur</code> nối tới phần đuôi chưa đảo, và nếu <code>cur == null</code> (đã đảo hết do <code>k &gt;= size</code>) thì gán <code>tail = oldFirst</code>. (Nếu rối bước dời con trỏ, xem bảng chạy tay 3 nút ở Gợi ý 2.)</li>
</ol>
<pre><code class="language-java">public void insertAfterCode(String targetCode, Device x) {
    // Duyet p tu head; thay p.info.code.equals(targetCode) thi noi q sau p va kiem p == tail
}

public void reverseFirstK(int k) {
    // Ca bien: head == null || head.next == null || k &lt;= 1
    // Luu oldFirst = head; dao toi da k lien ket bang prev/cur/nxt
    // Gan head = prev; oldFirst.next = cur; neu cur == null thi tail = oldFirst;
}</code></pre>
<p>Biên dịch, chạy lựa chọn <code>3</code> và kiểm <code>f3.txt</code> (tệp này kiểm luôn cả ca <code>k = 3</code> lẫn ca <code>k = 99 &gt;= size</code>):</p>
<div class="out">loaded: (UNO-01,ArduinoUno,150) (ESP-02,ESP32Dev,220) (OSC-04,MiniScope,480) (LOG-06,LogicAnalyzer,310) (PWR-08,BenchSupply,350)
after insertAfterCode: (UNO-01,ArduinoUno,150) (ESP-02,ESP32Dev,220) (GPS-10,Neo6M,190) (OSC-04,MiniScope,480) (LOG-06,LogicAnalyzer,310) (PWR-08,BenchSupply,350) (BAT-11,LiPoPack,120) | tail=BAT-11
after reverseFirstK(3): (GPS-10,Neo6M,190) (ESP-02,ESP32Dev,220) (UNO-01,ArduinoUno,150) (OSC-04,MiniScope,480) (LOG-06,LogicAnalyzer,310) (PWR-08,BenchSupply,350) (BAT-11,LiPoPack,120)
head=GPS-10 | tail=BAT-11
after reverseFirstK(99): (BAT-11,LiPoPack,120) (PWR-08,BenchSupply,350) (LOG-06,LogicAnalyzer,310) (OSC-04,MiniScope,480) (UNO-01,ArduinoUno,150) (ESP-02,ESP32Dev,220) (GPS-10,Neo6M,190)
all head=BAT-11 | tail=GPS-10</div>
<p><strong>Đạt khi:</strong> <code>GPS-10</code> nằm ngay sau <code>ESP-02</code>, <code>BAT-11</code> thành <code>tail</code> mới, <code>reverseFirstK(3)</code> đưa <code>GPS-10</code> lên <code>head</code> mà vẫn giữ <code>tail=BAT-11</code>, <code>reverseFirstK(99)</code> đảo sạch cả chuỗi với <code>all head=BAT-11 | tail=GPS-10</code>, và cả 4 phép thử ở <code>KiemTra</code> T3 đều <code>PASS</code>.</p>

<h4>Nhiệm vụ 4 — Phát hiện chu trình hỏng (Floyd) và xoay hàng đợi sang phải <code>k</code> bước (<code>f4</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Phần 4a vận dụng thuật toán Rùa và Thỏ của Floyd từ <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-luyen-tap-list">bài 1.5 (Bài 2)</a> để bắt lỗi vòng lặp con trỏ trong <code>O(n)</code> thời gian và <code>O(1)</code> bộ nhớ phụ mà không cần <code>HashSet</code>. Thay vì lặp lại bài trộn hai danh sách đã sắp (bạn đã luyện kỹ ở Bài 1.5 và Bài 1.6), phần 4b rèn một biến thể mới rất hay gặp ở PE và phỏng vấn: <strong>xoay danh sách liên kết đơn sang phải <code>k</code> bước tại chỗ</strong> — đưa <code>k</code> thiết bị cuối lên đầu hàng hiệu chuẩn khẩn bằng cách tạm nối vòng <code>last.next = head</code> rồi cắt ngay sau <code>newTail</code>.</p>
<p><strong>Việc phải làm:</strong> Cài đặt hai phương thức trong <code>DeviceList.java</code>:</p>
<ol>
<li><code>hasCycle(Node start)</code> — đặt cả <code>slow</code> và <code>fast</code> tại <code>start</code>; lặp khi <code>fast != null &amp;&amp; fast.next != null</code>, mỗi vòng cho <code>slow = slow.next</code> (+1 bước) và <code>fast = fast.next.next</code> (+2 bước); trả về <code>true</code> ngay khi <code>slow == fast</code>, ngược lại trả <code>false</code>.</li>
<li><code>rotateRight(int k)</code> — nếu danh sách ít hơn 2 nút hoặc <code>k &lt;= 0</code> thì thoát ngay. Ngược lại, đi tới nút cuối <code>last</code> đồng thời đếm độ dài <code>n</code>, chuẩn hoá <code>steps = k % n</code> (nếu <code>steps == 0</code> thì dừng), đi từ <code>head</code> đúng <code>n - steps - 1</code> bước để tìm <code>newTail</code>, lưu <code>newHead = newTail.next</code>, nối vòng tạm <code>last.next = head</code>, cắt vòng <code>newTail.next = null</code> rồi cập nhật <code>head = newHead; tail = newTail;</code>. Tái sử dụng nguyên các nút <code>Node</code> gốc trong <code>O(n)</code> thời gian và <code>O(1)</code> bộ nhớ phụ.</li>
</ol>
<pre><code class="language-java">public static boolean hasCycle(Node start) {
    // slow di 1 buoc, fast di 2 buoc; gap nhau =&gt; co chu trinh
    return false;
}

public void rotateRight(int k) {
    // Dem n &amp; tim last; steps = k % n; tim newTail o vi tri (n - steps - 1)
    // Noi vong tam last.next = head, cat newTail.next = null, cap nhat head &amp; tail
}</code></pre>
<p>Biên dịch, chạy lựa chọn <code>4</code> và kiểm <code>f4.txt</code>:</p>
<div class="out">clean hasCycle=false
corrupted hasCycle=true
before rotate: (A-01,CableKit,120) (A-02,SensorPack,250) (A-03,LogicPod,310) (A-04,PowerLab,390) (A-05,ScopePro,480)
after rotateRight(2): (A-04,PowerLab,390) (A-05,ScopePro,480) (A-01,CableKit,120) (A-02,SensorPack,250) (A-03,LogicPod,310) | head=A-04 | tail=A-03
after rotateRight(7): (A-02,SensorPack,250) (A-03,LogicPod,310) (A-04,PowerLab,390) (A-05,ScopePro,480) (A-01,CableKit,120) | head=A-02 | tail=A-01</div>
<p><strong>Đạt khi:</strong> <code>clean hasCycle=false</code>, <code>corrupted hasCycle=true</code>, <code>rotateRight(2)</code> đưa <code>A-04</code> lên <code>head</code> và <code>A-03</code> xuống <code>tail</code>, <code>rotateRight(7)</code> xoay tiếp đúng <code>7 % 5 = 2</code> bước thành <code>head=A-02 | tail=A-01</code>, và cả 6 phép thử ở <code>KiemTra</code> T4 đều <code>PASS</code> (kể cả kiểm tra so tham chiếu chứng minh không tạo <code>Node</code> mới).</p>

<h4>Nhiệm vụ 5 — Cài danh sách đôi có lính canh và gỡ lỗi lịch trực vòng đơn (<code>f5</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Danh sách liên kết đơn không thể xoá nút cuối hay đưa một nút đang cầm lên đầu trong <code>O(1)</code>. Ở nhiệm vụ này bạn làm trọn hai cấu trúc còn lại của Chương 1: danh sách liên kết đôi có hai nút lính canh theo sách Goodrich (<a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-doubly-sentinel">bài 1.3</a>) và danh sách liên kết vòng đơn chỉ giữ <code>tail</code> (<a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-slide-csd4-1">1.A Slide 13–15</a>). Trước khi sửa gì ở Nhiệm vụ 5, hãy chạy <code>java Main</code>, chọn <code>5</code> rồi <code>0</code> và xem hai dòng triệu chứng hỏng của lịch trực vòng trong <code>f5.txt</code>:</p>
<div class="out">roster trace: An(2) -&gt; An(1) -&gt; An(0) -&gt; Binh(0) -&gt; Chi(1) -&gt; Chi(0) -&gt; Chi(-1) -&gt; Chi(-2) -&gt; Chi(-3) -&gt; Chi(-4) -&gt; Chi(-5) -&gt; Chi(-6) -&gt; Chi(-7) -&gt; Chi(-8) -&gt; Chi(-9) -&gt; Chi(-10) -&gt; Chi(-11) -&gt; Chi(-12) -&gt; Chi(-13) -&gt; Chi(-14)
roster done: isEmpty=false | steps=20</div>
<p>Đọc kỹ dấu vết sự cố trên — có hai lỗi lộ ngay trước mắt:</p>
<ol>
<li><code>An(2) -&gt; An(1) -&gt; An(0)</code>: <code>An</code> trực liền 3 lượt liên tiếp vì <code>rotate()</code> còn trống (<code>TODO</code>), nên <code>tail.next</code> không xoay sang sinh viên kế tiếp.</li>
<li><code>Chi(0) -&gt; Chi(-1) -&gt; ... -&gt; Chi(-14)</code> cùng <code>isEmpty=false | steps=20</code>: khi vòng chỉ còn đúng 1 sinh viên, <code>head == tail</code> (<code>tail.next</code> trỏ ngược về chính <code>tail</code>). Hàm <code>removeFirst()</code> có sẵn chỉ chạy <code>tail.next = head.next;</code> mà quên kiểm <code>if (head == tail) tail = null;</code> — kết quả <code>Chi</code> tự trỏ vào chính mình mãi mãi cho tới khi chốt an toàn <code>step &lt; 20</code> của <code>Main</code> cắt vòng lặp vô hạn!</li>
</ol>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Trong <code>DoublySentinelList.java</code>, cài <code>addBetween(Device x, DNode p, DNode s)</code>, <code>remove(DNode n)</code> (chặn không cho xoá <code>null</code>, <code>header</code> hay <code>trailer</code>), và <code>moveToFront(DNode n)</code> trong <code>O(1)</code>. Nhờ hai nút lính canh <code>header</code> và <code>trailer</code>, không cần bất kỳ câu lệnh <code>if</code> nào kiểm tra rỗng hay đầu/cuối.<br><strong>Lưu ý quan trọng cho <code>moveToFront(n)</code>:</strong> KHÔNG gọi <code>remove(n)</code> rồi <code>addBetween(...)</code>/<code>addFirst(...)</code> — <code>remove(n)</code> xoá <code>n.prev</code>/<code>n.next</code> thành <code>null</code> và giảm <code>size</code>, còn <code>addBetween</code> tạo một <code>DNode</code> mới (làm sai yêu cầu không cấp phát nút mới và hỏng tham chiếu nút cũ). Hãy giữ nguyên <code>size</code>, khép hai hàng xóm cũ của <code>n</code> (2 liên kết) rồi nối lại bốn liên kết giữa <code>header</code> và <code>header.next</code>.</li>
<li>Trong <code>CircularRoster.java</code> (nơi <code>addLast</code> đã cài sẵn chỉ dùng <code>tail</code>, với <code>tail.next</code> là người đứng đầu): cài <code>rotate()</code> trong <code>O(1)</code> (<code>if (tail != null) tail = tail.next;</code>), và <strong>sửa lỗi vòng 1 nút trong <code>removeFirst()</code></strong> bằng cách tách rõ <code>if (head == tail) tail = null; else tail.next = head.next;</code> và gán <code>head.next = null;</code> trước khi trả về <code>head</code>.</li>
</ol>
<pre><code class="language-java">// DoublySentinelList.java
public DNode addBetween(Device x, DNode p, DNode s) { ... }   // O(1)
public Device remove(DNode n) { ... }                          // O(1), khong xoa header/trailer
public void moveToFront(DNode n) { ... }                       // O(1), doi lien ket tai cho, giu nguyen size

// CircularRoster.java (addLast da co san)
public void rotate() { ... }                                   // O(1): tail = tail.next
public RNode removeFirst() { ... }                             // O(1): sua loi vong 1 nut (head == tail)</code></pre>
<p>Biên dịch, chạy lựa chọn <code>5</code> và kiểm <code>f5.txt</code>:</p>
<div class="out">doubly forward: (ESP-02,ESP32Dev,220) (LOG-06,LogicAnalyzer,310) (UNO-01,ArduinoUno,150)
doubly backward: (UNO-01,ArduinoUno,150) (LOG-06,LogicAnalyzer,310) (ESP-02,ESP32Dev,220)
removedLast=(OSC-04,MiniScope,480) | keptFirstRef=true | size=3
roster trace: An(2) -&gt; Binh(0) -&gt; Chi(1) -&gt; An(1) -&gt; Chi(0) -&gt; An(0)
roster done: isEmpty=true | steps=6</div>
<p><strong>Đạt khi:</strong> <code>doubly backward</code> là bản đảo ngược chính xác của <code>doubly forward</code>, <code>OSC-04</code> bị gỡ trong <code>O(1)</code>, lịch xoay vòng chạy gọn 6 lượt về <code>isEmpty=true | steps=6</code>, và cả 9 phép thử ở <code>KiemTra</code> T5 đều <code>PASS</code> (kể cả kiểm tra <code>dl.header.next == d2 &amp;&amp; dl.size() == 3</code>).</p>

<h4>Nhiệm vụ 6 — Sửa ba bẫy Java List API hay gặp khi đi làm (<code>f6</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Ra ngoài phòng thi, đa số dự án dùng sẵn <code>java.util.ArrayList</code> và <code>java.util.LinkedList</code> (<a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-java-list-api">bài 1.4</a> và <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-slide-csd4-1">1.A Slide 19–21</a>). Trước khi sửa <code>JavaListBench.java</code>, chạy lại <code>java Main</code>, chọn <code>6</code> rồi <code>0</code> và mở tệp <code>f6.txt</code>:</p>
<div class="out">n=500 | singlyIndexedHops=124750 | singlePassSteps=0 | sumFees=0
removeOverFee(&gt;300): ERROR ConcurrentModificationException
removeFeeValue(2): removed=false | fees=[10, 2, 30, 20]</div>
<p>Nhìn kỹ con số đầu tiên: trên danh sách liên kết đơn như <code>DeviceList</code>, đọc theo chỉ số <code>0</code> đến <code>499</code> kiểu <code>get(i)</code> nhảy <code>0 + 1 + ... + 499 = 124.750</code> bước con trỏ (<code>n(n-1)/2 = O(n²)</code>); còn <code>java.util.LinkedList</code> của JDK là danh sách đôi nên đi từ đầu gần hơn (xấp xỉ <code>n²/4 ≈ 62.500</code> bước với <code>n = 500</code>), vẫn là <code>O(n²)</code>! Trong khi đó, một lượt duyệt tuần tự bằng <code>for-each</code>/<code>Iterator</code> chỉ đi qua đúng <code>500</code> phần tử (<code>O(n)</code>). Còn việc gọi <code>list.remove(d)</code> bên trong vòng <code>for-each</code> kích hoạt bộ duyệt fail-fast (hỏng là báo ngay) và ném <code>ConcurrentModificationException</code>.</p>
<p><strong>Việc phải làm:</strong> Hoàn thiện cả ba hàm trong <code>JavaListBench.java</code>:</p>
<ol>
<li><code>sumFeesForEach(List&lt;Device&gt; list)</code> — duyệt đúng một lượt bằng vòng <code>for-each</code>, cộng dồn <code>sum += d.fee</code> và tăng <code>steps++</code> sau mỗi phần tử, rồi trả về <code>new long[] { sum, steps }</code> (tự đo trực tiếp <code>O(n)</code> trên cả <code>ArrayList</code> lẫn <code>LinkedList</code> ngay từ vòng lặp của bạn).</li>
<li><code>removeOverFee(LinkedList&lt;Device&gt; list, int maxFee)</code> — thay vòng <code>for-each</code> hỏng bằng <code>Iterator&lt;Device&gt;</code> tường minh và xoá qua <code>it.remove()</code> để mỗi lần gỡ chỉ tốn <code>O(1)</code> mà không văng ngoại lệ.</li>
<li><code>removeFeeValue(ArrayList&lt;Integer&gt; fees, int feeValue)</code> — gọi <code>fees.remove(Integer.valueOf(feeValue))</code> để Java chọn hàm nạp chồng <code>remove(Object)</code> thay vì <code>remove(int index)</code>.</li>
</ol>
<p>Biên dịch, chạy lựa chọn <code>6</code> và kiểm <code>f6.txt</code>:</p>
<div class="out">n=500 | singlyIndexedHops=124750 | singlePassSteps=500 | sumFees=150000
removeOverFee(&gt;300): removed=2 | left=[(UNO-01,ArduinoUno,150), (ESP-02,ESP32Dev,220)]
removeFeeValue(2): removed=true | fees=[10, 30, 20]</div>
<p><strong>Đạt khi:</strong> <code>singlePassSteps=500</code> và <code>sumFees=150000</code> ra trực tiếp từ vòng <code>for-each</code> bạn viết, <code>removeOverFee</code> xoá được 2 thiết bị không văng lỗi, <code>removeFeeValue(2)</code> xoá đúng giá trị <code>2</code> (còn <code>[10, 30, 20]</code>, không phải <code>[10, 2, 20]</code>), và cả 3 phép thử ở <code>KiemTra</code> T6 đều <code>PASS</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên cập nhật <code>tail</code> tạo ra lỗi "mất dữ liệu âm thầm" ở lần thêm kế tiếp.</strong> Khi xoá nút cuối của danh sách liên kết đơn mà không lùi <code>tail = prev</code> (hoặc xoá nút duy nhất mà quên <code>tail = null</code>), in danh sách ra ngay lúc đó trông vẫn đúng — khiến bạn tưởng bài đã qua! Lỗi chỉ bùng nổ ở lần <code>addLast()</code> tiếp theo: nút mới bị gắn vào nút "ma" đã tháo, còn duyệt từ <code>head</code> không bao giờ thấy nó. Hãy luôn thử gọi thêm một lần <code>addLast()</code> ngay sau mọi hàm xoá, đảo hoặc xoay danh sách.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quay mũi tên trước khi lưu <code>next</code>, hoặc chỉ cập nhật một chiều trên danh sách đôi.</strong> Gán <code>cur.next = prev</code> trước khi giữ lại <code>Node nxt = cur.next</code> là cắt đứt và làm mất vĩnh viễn phần đuôi danh sách. Trên <code>DoublySentinelList</code>, sửa <code>next</code> mà quên sửa <code>prev</code> làm <code>forwardLine()</code> trông đúng còn <code>backwardLine()</code> hỏng bét — còn gọi <code>remove(n)</code> rồi <code>addBetween(...)</code> trong <code>moveToFront</code> sẽ cấp phát nút mới và làm hỏng tham chiếu nút cũ. Luôn kiểm <code>forwardLine()</code> và <code>backwardLine()</code> đối xứng nhau và <code>size</code> không đổi.</p></div>
<table>
<thead><tr><th>Triệu chứng</th><th>Nguyên nhân gốc</th><th>Cách sửa</th></tr></thead>
<tbody>
<tr><td><code>removeByCode("OSC-04")</code> trả <code>false</code> dù danh sách vẫn in ra <code>OSC-04</code></td><td>So sánh hai đối tượng <code>String</code> bằng <code>==</code> (so địa chỉ tham chiếu) thay vì so nội dung; chuỗi đọc từ tệp là đối tượng mới trên heap</td><td>Luôn dùng <code>code.equals(cur.info.code)</code> (sau khi kiểm <code>code != null</code>)</td></tr>
<tr><td>Lịch trực vòng lặp vô hạn ở sinh viên cuối (<code>Chi(-1) -&gt; Chi(-2) ...</code>, <code>steps=20</code>)</td><td>Ở danh sách vòng 1 nút, <code>head == tail</code> (<code>tail.next == tail</code>); chạy <code>tail.next = head.next</code> vẫn giữ <code>tail</code> khác <code>null</code> và tự trỏ về chính nó</td><td>Tách rõ nhánh vòng 1 nút: <code>if (head == tail) tail = null; else tail.next = head.next;</code></td></tr>
<tr><td>Chương trình treo đứng ở Nhiệm vụ 4 (<code>rotateRight</code> hoặc <code>hasCycle</code>)</td><td>Đã nối vòng tạm <code>last.next = head</code> trong <code>rotateRight</code> mà quên cắt <code>newTail.next = null</code>, hoặc duyệt chuỗi lạ bằng <code>while (p != null)</code></td><td>Luôn cắt <code>newTail.next = null</code> sau khi lưu <code>newHead = newTail.next</code>; kiểm <code>hasCycle</code> trước khi duyệt dữ liệu chưa tin cậy</td></tr>
<tr><td>Nổ <code>ConcurrentModificationException</code> ở Nhiệm vụ 6</td><td>Gọi trực tiếp <code>list.remove(d)</code> trong vòng <code>for (Device d : list)</code> làm lệch biến đếm <code>modCount</code> của iterator</td><td>Lấy <code>Iterator&lt;Device&gt; it = list.iterator();</code> rồi gọi <code>it.remove()</code></td></tr>
<tr><td><code>removeFeeValue(fees, 2)</code> xoá mất số <code>30</code> thay vì số <code>2</code></td><td><code>fees.remove(2)</code> gọi vào hàm <code>remove(int index)</code>, xoá phần tử ở vị trí chỉ số 2 (<code>30</code>)</td><td>Đóng hộp tường minh: <code>fees.remove(Integer.valueOf(feeValue))</code> để gọi <code>remove(Object)</code></td></tr>
<tr><td>Không biên dịch được trong Eclipse / JDK 8 phòng thi</td><td>Dùng <code>var</code> (Java 10+), <code>switch</code> mũi tên (Java 14+), hoặc <code>List.of</code> (Java 9+)</td><td>Giữ đúng cú pháp Java 8: khai báo kiểu đầy đủ, <code>switch ... break</code> cổ điển, <code>new ArrayList&lt;Type&gt;()</code></td></tr>
</tbody>
</table>

<h3>💡 Gợi ý</h3>
<p>Tự vẽ hộp và mũi tên ra giấy trước. Chỉ mở từng bậc gợi ý khi thật sự bị kẹt.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ và bốn ca biên phải kiểm</summary>
<ul>
<li>Với mọi hàm trên <code>DeviceList</code>, luôn chạy tay bốn tình huống trước khi gõ: (1) danh sách rỗng, (2) danh sách 1 nút, (3) tác động ở <code>head</code>, (4) tác động ở <code>tail</code>.</li>
<li>Ở <code>reverseFirstK(k)</code>, nhớ rằng <code>head</code> cũ (<code>oldFirst</code>) sau khi đảo sẽ trở thành nút cuối của đoạn vừa đảo, nên phải trỏ thẳng tới vị trí <code>cur</code> dừng lại.</li>
<li>Ở <code>rotateRight(k)</code>, chuẩn hoá <code>steps = k % n</code> trước! Nếu <code>steps == 0</code> thì không làm gì; ngược lại, <code>steps</code> nút cuối sẽ lên đầu nên nút cuối mới (<code>newTail</code>) nằm ở chỉ số <code>n - steps - 1</code> (đếm từ 0).</li>
<li>Ở <code>DoublySentinelList.moveToFront(n)</code>, KHÔNG gọi <code>remove(n)</code> rồi <code>addBetween(...)</code> (xoá <code>n.prev</code>/<code>n.next</code> thành <code>null</code>, đổi <code>size</code> và cấp phát nút mới) — hãy giữ nguyên <code>size</code> và chỉ nối lại các liên kết trực tiếp.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Ví dụ chạy tay từng bước &amp; thứ tự nối con trỏ</summary>
<ul>
<li><strong>Nhiệm vụ 2 (<code>removeByCode</code>):</strong> Ở nhánh xoá <code>head</code>, ngay sau <code>head = head.next;</code> thêm <code>if (head == null) tail = null;</code>. Ở nhánh vòng lặp, ngay sau <code>prev.next = cur.next;</code> thêm <code>if (cur == tail) tail = prev;</code>.</li>
<li><strong>Nhiệm vụ 3b (chạy tay <code>reverseFirstK(3)</code> trên <code>A -&gt; B -&gt; C -&gt; D</code>, đã lưu <code>oldFirst = A</code>):</strong></li>
</ul>
<table>
<thead><tr><th>Bước</th><th><code>prev</code></th><th><code>cur</code></th><th><code>nxt</code></th><th><code>count</code></th><th>Các mũi tên sau bước này</th></tr></thead>
<tbody>
<tr><td>Đầu</td><td><code>null</code></td><td><code>A</code></td><td>—</td><td><code>0</code></td><td><code>A -&gt; B -&gt; C -&gt; D</code></td></tr>
<tr><td>Lượt 1</td><td><code>A</code></td><td><code>B</code></td><td><code>B</code></td><td><code>1</code></td><td><code>null &lt;- A</code> &nbsp;|&nbsp; <code>B -&gt; C -&gt; D</code></td></tr>
<tr><td>Lượt 2</td><td><code>B</code></td><td><code>C</code></td><td><code>C</code></td><td><code>2</code></td><td><code>null &lt;- A &lt;- B</code> &nbsp;|&nbsp; <code>C -&gt; D</code></td></tr>
<tr><td>Lượt 3</td><td><code>C</code></td><td><code>D</code></td><td><code>D</code></td><td><code>3</code></td><td><code>null &lt;- A &lt;- B &lt;- C</code> &nbsp;|&nbsp; <code>D</code> (dừng vì <code>count == 3</code>)</td></tr>
<tr><td>Nối lại</td><td><code>C</code></td><td><code>D</code></td><td>—</td><td><code>3</code></td><td><code>head = prev (C)</code>, <code>oldFirst.next = cur (A -&gt; D)</code> =&gt; <code>C -&gt; B -&gt; A -&gt; D</code>. Nếu <code>cur == null</code> thì gán <code>tail = oldFirst</code>.</td></tr>
</tbody>
</table>
<ul>
<li><strong>Nhiệm vụ 4a (chạy tay <code>hasCycle</code> trên <code>C1 -&gt; C2 -&gt; C3 -&gt; C2</code>):</strong> Luôn viết <code>while (fast != null &amp;&amp; fast.next != null)</code> (kiểm <code>fast != null</code> trước!). Ban đầu <code>(slow, fast) = (C1, C1)</code> -&gt; bước 1: <code>(C2, C3)</code> -&gt; bước 2: <code>(C3, C3)</code> -&gt; gặp nhau, trả về <code>true</code>!</li>
<li><strong>Nhiệm vụ 5b (<code>CircularRoster.removeFirst</code>):</strong> Vì <code>tail.next</code> là nút đầu vòng, khi chỉ còn 1 nút thì <code>head == tail</code>. Gán <code>tail = null</code> để làm rỗng vòng; khi có từ 2 nút trở lên thì gán <code>tail.next = head.next</code> để gỡ <code>head</code> mà vẫn giữ vòng kín.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Khung vòng lặp (tự điền phép gán con trỏ)</summary>
<ul>
<li><strong>Khung vòng lặp <code>reverseFirstK(int k)</code>:</strong>
<pre><code class="language-java">Node oldFirst = head, prev = null, cur = head;
int count = 0;
while (cur != null &amp;&amp; count &lt; k) {
    // 1. Luu cur.next vao bien tam nxt
    // 2. Quay mui ten cur.next ve prev
    // 3. Tien prev va cur len 1 nut; tang count++
}
// 4. Cap nhat head, noi oldFirst.next = cur, va doi tail = oldFirst neu cur == null</code></pre>
</li>
<li><strong>Khung <code>rotateRight(int k)</code>:</strong>
<pre><code class="language-java">// 1. Di toi nut cuoi last dong thoi dem n; tinh steps = k % n (bang 0 thi return)
// 2. Di (n - steps - 1) buoc tu head de toi newTail; luu newHead = newTail.next
// 3. Noi vong tam (last.next = head), cat (newTail.next = null), cap nhat head &amp; tail</code></pre>
</li>
<li><strong>Khung <code>DoublySentinelList.moveToFront(DNode n)</code>:</strong> Chặn <code>n == null || n == header || n == trailer || n == header.next</code>; nối tắt hai hàng xóm cũ <code>n.prev</code> và <code>n.next</code> (2 liên kết); lưu <code>first = header.next</code> rồi cập nhật 4 liên kết giữa <code>header</code>, <code>n</code> và <code>first</code> mà không đổi <code>size</code>.</li>
<li><strong>Khung <code>JavaListBench.removeOverFee</code>:</strong> Lấy <code>Iterator&lt;Device&gt; it = list.iterator();</code>, lặp <code>while (it.hasNext())</code>, đọc <code>Device d = it.next();</code>, và khi <code>d.fee &gt; maxFee</code> thì gọi <code>it.remove(); removed++;</code>.</li>
</ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<p>Tự chấm nghiêm ngặt như máy chấm PE CSD201. Nếu project không biên dịch được bằng Java 8 thì toàn bộ bài tính 0 điểm.</p>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 (<code>f1</code>) — <code>addLastValid</code> lọc &amp; nối cuối <code>O(1)</code></td><td>1.5</td><td><code>f1.txt</code> đúng 5 thiết bị, <code>head=UNO-01</code>, <code>tail=PWR-08</code>, <code>count=5</code>; kiểm đủ 4 phép thử ở <code>KiemTra</code> T1 (gồm ca toàn dữ liệu lỗi)</td></tr>
<tr><td>Nhiệm vụ 2 (<code>f2</code>) — Sửa đủ 2 lỗi trong <code>removeByCode</code></td><td>2</td><td><code>f2.txt</code> xoá được <code>OSC-04</code> bằng <code>.equals</code>, cập nhật <code>tail</code> sau khi xoá <code>CAM-08</code>, thấy <code>NEW-09</code>, ca 1 nút ra <code>head=tail=null</code>; kiểm <code>KiemTra</code> T2</td></tr>
<tr><td>Nhiệm vụ 3 (<code>f3</code>) — <code>insertAfterCode</code> &amp; <code>reverseFirstK</code></td><td>1.5</td><td><code>f3.txt</code> hiện <code>tail=BAT-11</code>, <code>reverseFirstK(3)</code> và <code>reverseFirstK(99)</code> (<code>all head=BAT-11 | tail=GPS-10</code>); kiểm <code>KiemTra</code> T3 + đọc mã xác nhận <code>O(1)</code> bộ nhớ phụ</td></tr>
<tr><td>Nhiệm vụ 4 (<code>f4</code>) — Floyd <code>hasCycle</code> &amp; xoay <code>rotateRight</code></td><td>1.5</td><td><code>f4.txt</code> phân biệt sạch/vòng và xoay 2, 7 bước (<code>k &gt;= size</code>); kiểm tái sử dụng nút gốc và đủ 6 phép thử ở <code>KiemTra</code> T4 + xác nhận <code>O(1)</code> bộ nhớ phụ trong mã</td></tr>
<tr><td>Nhiệm vụ 5 (<code>f5</code>) — <code>DoublySentinelList</code> &amp; <code>CircularRoster</code></td><td>2</td><td><code>f5.txt</code> duyệt xuôi/ngược đối xứng hoàn toàn và vòng trực xong 6 lượt về <code>isEmpty=true</code>; kiểm <code>p.next.prev == p</code>, <code>moveToFront</code> không cấp phát nút mới và ca 1 nút vòng ở <code>KiemTra</code> T5</td></tr>
<tr><td>Nhiệm vụ 6 (<code>f6</code>) — <code>JavaListBench</code> (Iterator &amp; <code>ArrayList</code>)</td><td>1.5</td><td><code>f6.txt</code> in <code>singlePassSteps=500 | sumFees=150000</code>, xoá 2 mục không văng <code>ConcurrentModificationException</code>, xoá đúng giá trị <code>2</code> thay vì chỉ số <code>2</code>; kiểm <code>KiemTra</code> T6</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Biên dịch sạch Java 8 + đủ 6 tệp khớp + <code>KiemTra</code> in 30 PASS và <code>ALL TESTS PASSED</code></td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Đối chiếu mã của bạn với lời giải đầy đủ bên dưới. Mọi cấu trúc dữ liệu bài yêu cầu đều được tự cài bằng Java 8 thuần, không mượn <code>java.util.LinkedList</code> (các lớp trong <code>java.util</code> chỉ dùng ở <code>Main</code> để gom dòng ghi tệp và ở <code>JavaListBench</code> vì Nhiệm vụ 6 chủ đích luyện Java List API).</p>

<p><strong>1. Mã đầy đủ <code>DeviceList.java</code> (Nhiệm vụ 1–4):</strong></p>
<pre><code class="language-java">import java.io.BufferedReader;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStreamReader;

public class DeviceList {
    public Node head;
    public Node tail;

    public boolean isEmpty() { return head == null; }
    public void clear() { head = null; tail = null; }

    public int size() {
        int n = 0;
        for (Node p = head; p != null; p = p.next) n++;
        return n;
    }

    public String toLine() {
        if (isEmpty()) return "(empty)";
        StringBuilder sb = new StringBuilder();
        for (Node p = head; p != null; p = p.next) {
            if (sb.length() &gt; 0) sb.append(' ');
            sb.append(p.info.toString());
        }
        return sb.toString();
    }

    public void loadFromFile(String path) throws IOException {
        clear();
        BufferedReader br = new BufferedReader(
                new InputStreamReader(new FileInputStream(path), "UTF-8"));
        try {
            String line;
            while ((line = br.readLine()) != null) {
                line = line.trim();
                if (line.isEmpty()) continue;
                String[] parts = line.split("&#92;&#92;s+");
                if (parts.length &lt; 3) continue;
                addLastValid(parts[0], parts[1], Integer.parseInt(parts[2]));
            }
        } finally {
            br.close();
        }
    }

    public void addLastRaw(Device d) {
        Node q = new Node(d, null);
        if (isEmpty()) { head = tail = q; }
        else { tail.next = q; tail = q; }
    }

    // Nhiem vu 1: them vao cuoi O(1) co kiem tra hop le
    public void addLastValid(String code, String name, int fee) {
        if (code == null || fee &lt;= 0 || code.startsWith("TMP")) {
            return;
        }
        Node q = new Node(new Device(code, name, fee), null);
        if (isEmpty()) {
            head = tail = q;
        } else {
            tail.next = q;
            tail = q;
        }
    }

    // Nhiem vu 2: xoa O(n) dung .equals() va cap nhat tail du moi nhanh
    public boolean removeByCode(String code) {
        if (isEmpty() || code == null) {
            return false;
        }
        if (code.equals(head.info.code)) {
            head = head.next;
            if (head == null) {
                tail = null;
            }
            return true;
        }
        Node prev = head;
        Node cur = head.next;
        while (cur != null) {
            if (code.equals(cur.info.code)) {
                prev.next = cur.next;
                if (cur == tail) {
                    tail = prev;
                }
                return true;
            }
            prev = cur;
            cur = cur.next;
        }
        return false;
    }

    // Nhiem vu 3a: chen sau targetCode trong O(n), khong thay thi them cuoi
    public void insertAfterCode(String targetCode, Device x) {
        if (x == null) {
            return;
        }
        if (isEmpty()) {
            addLastRaw(x);
            return;
        }
        for (Node p = head; p != null; p = p.next) {
            if (p.info.code.equals(targetCode)) {
                Node q = new Node(x, p.next);
                p.next = q;
                if (p == tail) {
                    tail = q;
                }
                return;
            }
        }
        addLastRaw(x);
    }

    // Nhiem vu 3b: dao k nut dau tai cho — O(min(k, n)) thoi gian, O(1) bo nho phu
    public void reverseFirstK(int k) {
        if (head == null || head.next == null || k &lt;= 1) {
            return;
        }
        Node oldFirst = head;
        Node prev = null;
        Node cur = head;
        int count = 0;
        while (cur != null &amp;&amp; count &lt; k) {
            Node nxt = cur.next;
            cur.next = prev;
            prev = cur;
            cur = nxt;
            count++;
        }
        head = prev;
        oldFirst.next = cur;
        if (cur == null) {
            tail = oldFirst;
        }
    }

    // Nhiem vu 4a: Floyd (rua va tho) — O(n) thoi gian, O(1) bo nho
    public static boolean hasCycle(Node start) {
        Node slow = start;
        Node fast = start;
        while (fast != null &amp;&amp; fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                return true;
            }
        }
        return false;
    }

    // Nhiem vu 4b: xoay danh sach sang phai k buoc tai cho — O(n) thoi gian, O(1) bo nho phu
    public void rotateRight(int k) {
        if (head == null || head.next == null || k &lt;= 0) {
            return;
        }
        int n = 1;
        Node last = head;
        while (last.next != null) {
            last = last.next;
            n++;
        }
        int steps = k % n;
        if (steps == 0) {
            return;
        }
        Node newTail = head;
        for (int i = 0; i &lt; n - steps - 1; i++) {
            newTail = newTail.next;
        }
        Node newHead = newTail.next;
        last.next = head;
        newTail.next = null;
        head = newHead;
        tail = newTail;
    }

    public int hopsToIndex(int index) {
        int hops = 0;
        Node p = head;
        while (p != null &amp;&amp; hops &lt; index) { p = p.next; hops++; }
        return hops;
    }
}</code></pre>

<p><strong>2. Mã đầy đủ <code>DoublySentinelList.java</code> và <code>CircularRoster.java</code> (Nhiệm vụ 5):</strong></p>
<pre><code class="language-java">// --- DoublySentinelList.java ---
public class DoublySentinelList {
    public static class DNode {
        public Device info;
        public DNode prev, next;
        public DNode(Device info, DNode prev, DNode next) {
            this.info = info; this.prev = prev; this.next = next;
        }
    }
    public final DNode header;
    public final DNode trailer;
    private int size;

    public DoublySentinelList() {
        header = new DNode(null, null, null);
        trailer = new DNode(null, header, null);
        header.next = trailer;
        size = 0;
    }
    public int size() { return size; }
    public boolean isEmpty() { return size == 0; }

    public DNode addBetween(Device x, DNode p, DNode s) {
        DNode newest = new DNode(x, p, s);
        p.next = newest;
        s.prev = newest;
        size++;
        return newest;
    }
    public DNode addFirst(Device x) { return addBetween(x, header, header.next); }
    public DNode addLast(Device x) { return addBetween(x, trailer.prev, trailer); }

    public Device remove(DNode n) {
        if (n == null || n == header || n == trailer) return null;
        DNode pred = n.prev;
        DNode succ = n.next;
        pred.next = succ;
        succ.prev = pred;
        n.prev = null;
        n.next = null;
        size--;
        return n.info;
    }
    public Device removeLast() { return isEmpty() ? null : remove(trailer.prev); }

    public void moveToFront(DNode n) {
        if (n == null || n == header || n == trailer || n == header.next) return;
        n.prev.next = n.next;
        n.next.prev = n.prev;
        DNode first = header.next;
        n.prev = header;
        n.next = first;
        header.next = n;
        first.prev = n;
    }

    public String forwardLine() {
        if (isEmpty()) return "(empty)";
        StringBuilder sb = new StringBuilder();
        for (DNode p = header.next; p != trailer; p = p.next) {
            if (sb.length() &gt; 0) sb.append(' ');
            sb.append(p.info.toString());
        }
        return sb.toString();
    }
    public String backwardLine() {
        if (isEmpty()) return "(empty)";
        StringBuilder sb = new StringBuilder();
        for (DNode p = trailer.prev; p != header; p = p.prev) {
            if (sb.length() &gt; 0) sb.append(' ');
            sb.append(p.info.toString());
        }
        return sb.toString();
    }
}

// --- CircularRoster.java ---
public class CircularRoster {
    public static class RNode {
        public String student;
        public int slotsLeft;
        public RNode next;
        public RNode(String student, int slotsLeft) {
            this.student = student; this.slotsLeft = slotsLeft;
        }
    }
    public RNode tail;
    private int size;

    public boolean isEmpty() { return tail == null; }
    public int size() { return size; }

    public void addLast(String student, int slotsLeft) {
        RNode q = new RNode(student, slotsLeft);
        if (tail == null) {
            q.next = q;
            tail = q;
        } else {
            q.next = tail.next;
            tail.next = q;
            tail = q;
        }
        size++;
    }
    public RNode first() { return isEmpty() ? null : tail.next; }
    public void rotate() { if (tail != null) tail = tail.next; }

    public RNode removeFirst() {
        if (tail == null) return null;
        RNode head = tail.next;
        if (head == tail) tail = null;
        else tail.next = head.next;
        head.next = null;
        size--;
        return head;
    }
}</code></pre>

<p><strong>3. Mã đầy đủ <code>JavaListBench.java</code> (Nhiệm vụ 6):</strong></p>
<pre><code class="language-java">import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedList;
import java.util.List;

public class JavaListBench {
    public static long[] sumFeesForEach(List&lt;Device&gt; list) {
        long sum = 0L;
        long steps = 0L;
        for (Device d : list) {
            sum += d.fee;
            steps++;
        }
        return new long[] { sum, steps };
    }

    public static int removeOverFee(LinkedList&lt;Device&gt; list, int maxFee) {
        int removed = 0;
        Iterator&lt;Device&gt; it = list.iterator();
        while (it.hasNext()) {
            Device d = it.next();
            if (d.fee &gt; maxFee) {
                it.remove();
                removed++;
            }
        }
        return removed;
    }

    public static boolean removeFeeValue(ArrayList&lt;Integer&gt; fees, int feeValue) {
        return fees.remove(Integer.valueOf(feeValue));
    }
}</code></pre>

<p><strong>4. Biên dịch, xuất đủ 6 tệp PE và chạy bộ tự chấm <code>KiemTra</code> (đã đặt sẵn ở mục Chuẩn bị):</strong></p>
<pre><code class="language-bash">javac *.java
printf "7&#92;n0&#92;n" | java Main
java KiemTra</code></pre>
<div class="out">[f1] -&gt; f1.txt (5 devices)
[f2] -&gt; f2.txt
[f3] -&gt; f3.txt
[f4] -&gt; f4.txt
[f5] -&gt; f5.txt
[f6] -&gt; f6.txt
PASS T1 loadFromFile valid count
PASS T1 loadFromFile order
PASS T1 head and tail
PASS T1 all invalid leaves empty
PASS T2 remove middle by value (not ==)
PASS T2 remove tail updates tail
PASS T2 addLast after tail removal
PASS T2 remove head then last -&gt; both null
PASS T3 insertAfter tail updates tail
PASS T3 reverseFirstK(3) prefix
PASS T3 reverseFirstK(3) keeps tail
PASS T3 reverseFirstK(99) updates tail to old head
PASS T4 hasCycle clean is false
PASS T4 hasCycle loop is true
PASS T4 hasCycle null is false
PASS T4 rotateRight(2) head/tail
PASS T4 rotateRight reuses original nodes (no new Node)
PASS T4 rotateRight(7) handles k &gt;= size
PASS T5 doubly moveToFront forward
PASS T5 doubly moveToFront backward
PASS T5 doubly moveToFront keeps same DNode &amp; size
PASS T5 doubly invariant p.next.prev == p
PASS T5 doubly removeLast
PASS T5 circular first is tail.next
PASS T5 circular rotate moves Binh to front
PASS T5 circular removeFirst removes Binh
PASS T5 circular removeFirst last -&gt; empty
PASS T6 sumFeesForEach sum and steps
PASS T6 removeOverFee iterator safe
PASS T6 removeFeeValue removes value 2 not index 2
ALL TESTS PASSED</div>
<p><strong>Vì sao mỗi quyết định lại viết như vậy:</strong> <code>addLastValid</code> chặn dữ liệu hỏng ngay đầu hàm để danh sách không bao giờ chứa nút bẩn; <code>removeByCode</code> tách rõ nhánh <code>head</code> với nhánh <code>prev/cur</code> để <code>tail</code> không bao giờ bị bỏ quên; <code>reverseFirstK</code> giữ <code>oldFirst</code> một lần duy nhất để nối phần đuôi trong <code>O(1)</code>; <code>rotateRight</code> chuẩn hoá <code>k % n</code> rồi nối vòng tạm <code>last.next = head</code> và cắt <code>newTail.next = null</code> nên tái sử dụng toàn bộ nút cũ trong <code>O(1)</code> bộ nhớ phụ; <code>DoublySentinelList</code> dùng cặp lính canh <code>header</code>/<code>trailer</code> xoá sạch nhánh <code>null</code> và nối lại <code>moveToFront</code> tại chỗ không đổi <code>size</code>; còn <code>CircularRoster.removeFirst</code> tách nhánh <code>head == tail</code> để xoá sinh viên cuối cùng sạch sẽ bằng <code>tail = null</code>.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Xong sớm và muốn luyện lên mức phỏng vấn fresher/intern? Hãy thử thêm 3 mở rộng ngay trong thư mục của bạn:</p>
<ol>
<li><strong>Tìm đúng nút cửa vào chu trình (Floyd pha 2):</strong> Viết thêm <code>public static Node findCycleEntry(Node start)</code> trong <code>DeviceList</code>. Sau khi <code>slow</code> và <code>fast</code> gặp nhau, đưa một con trỏ về <code>start</code> rồi cho cả hai bước từng bước một cho tới khi gặp lại. <strong>Đạt khi:</strong> Trên chuỗi hỏng của <code>f4</code> (<code>A-03.next = A-02</code>), hàm trả về đúng nút <code>A-02</code> trong <code>O(n)</code> thời gian và <code>O(1)</code> bộ nhớ.</li>
<li><strong>Đảo ngược từng nhóm <code>k</code> nút:</strong> Mở rộng <code>reverseFirstK</code> thành <code>reverseInGroups(int k)</code> để danh sách 7 thiết bị với <code>k = 3</code> đảo đoạn 0–2, đảo tiếp đoạn 3–5 và giữ nguyên nút 6, vẫn giữ đúng cả <code>head</code> và <code>tail</code>. <strong>Đạt khi:</strong> Gọi <code>addLastRaw</code> sau đó vẫn nối đúng sau nút cuối thật sự.</li>
<li><strong>Bản nháp kệ LRU dung lượng cố định:</strong> Bọc <code>DoublySentinelList</code> với giới hạn sức chứa <code>3</code>. Trong lab này, hãy viết hàm tìm nút theo mã bằng duyệt tuyến tính <code>O(n)</code> <code>findByCode(String code)</code> từ <code>header.next</code> tới <code>trailer</code> (sau này ở Chương 7, <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-bam">bài 7.1</a>, bạn sẽ thay vòng tìm kiếm này bằng <code>HashMap&lt;String, DNode&gt;</code> để cả bộ nhớ đệm LRU đạt <code>O(1)</code>). Khi có sẵn mã thì gọi <code>moveToFront(node)</code>; khi chưa có, nếu <code>size() == 3</code> thì gọi <code>removeLast()</code> trong <code>O(1)</code> rồi <code>addFirst(device)</code>. <strong>Đạt khi:</strong> Chạy đúng chuỗi 5 lần truy cập <code>UNO-01</code>, <code>ESP-02</code>, <code>OSC-04</code>, <code>UNO-01</code>, <code>LOG-06</code> thì lượt thứ 4 đưa <code>UNO-01</code> lên đầu, lượt thứ 5 đẩy <code>ESP-02</code> ra (chứ không phải <code>UNO-01</code>!), và <code>forwardLine()</code> còn đúng thứ tự <code>LOG-06 -&gt; UNO-01 -&gt; OSC-04</code> với <code>size=3</code> cùng <code>backwardLine()</code> đối xứng hoàn toàn.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Lab này ứng với việc gì khi đi làm:</strong> Trong backend Java Spring Boot hay Node.js, bạn hiếm khi tự viết lớp <code>Node</code> cho nghiệp vụ CRUD thường, nhưng kiến thức Chương 1 quyết định trực tiếp hiệu năng và độ ổn định: ưu tiên <code>ArrayList</code> khi đọc ngẫu nhiên để tận dụng bộ nhớ đệm CPU (CPU cache), tránh vòng lặp <code>get(i)</code> <code>O(n²)</code> trên danh sách liên kết, hiểu danh sách liên kết đôi nằm bên trong bộ đệm LRU (cache LRU như Redis/Guava), và dùng <code>Iterator</code> an toàn khi dọn các phiên đăng nhập hoặc tác vụ hết hạn.</p>
<ul>
<li><strong>Câu phỏng vấn 1: "Vì sao trong Java <code>ArrayList</code> thường nhanh hơn <code>LinkedList</code> ngay cả khi có chèn phần tử?"</strong><br><strong>Trả lời mẫu:</strong> <code>LinkedList</code> chỉ chèn trong <code>O(1)</code> nếu bạn đã cầm sẵn <code>ListIterator</code> ngay tại nút đó; gọi <code>list.add(k, x)</code> vẫn phải đi bộ <code>O(k)</code> nút. Trong khi đó, <code>ArrayList</code> lưu các tham chiếu liền kề trong RAM nên rất thân thiện với cache CPU, và thêm ở cuối chỉ tốn <code>O(1)</code> khấu hao (amortized).</li>
<li><strong>Câu phỏng vấn 2: "Danh sách liên kết đơn có sẵn con trỏ <code>tail</code> thì xoá nút cuối có đạt <code>O(1)</code> không?"</strong><br><strong>Trả lời mẫu:</strong> Không, vẫn là <code>O(n)</code>. Có <code>tail</code> chỉ giúp biết nút nào sắp bị xoá, nhưng để cắt nó ra bạn cần nút đứng ngay trước nó (predecessor) để gán <code>prev.next = null</code> và <code>tail = prev</code>. Muốn tìm nút đó bắt buộc phải đi từ <code>head</code>, trừ khi đổi sang danh sách liên kết đôi có con trỏ <code>prev</code>.</li>
<li><strong>Câu phỏng vấn 3: "Làm sao phát hiện danh sách liên kết bị chu trình mà chỉ dùng <code>O(1)</code> bộ nhớ phụ?"</strong><br><strong>Trả lời mẫu:</strong> Dùng thuật toán Rùa và Thỏ của Floyd: <code>slow</code> bước 1 nút, <code>fast</code> bước 2 nút. Nếu không có vòng, <code>fast</code> sẽ chạm <code>null</code> trước; nếu có vòng, bên trong vòng lặp khoảng cách giữa hai con trỏ giảm đi đúng 1 sau mỗi lượt nên chắc chắn gặp nhau trong <code>O(n)</code>.</li>
</ul>
<p>Bạn có thể luyện sâu thêm dạng phỏng vấn ở <a href="/courses/dsa-interview">Coding Interview Prep</a>, hiểu kỹ Collections/JVM hơn ở <a href="/courses/java-core-chuyen-sau">Java Core In Depth</a>, hoặc bám theo <a href="/roadmap/dsa">lộ trình DSA</a>.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Singly linked list (danh sách liên kết đơn)</span><span class="v">Chuỗi các nút, mỗi nút chứa dữ liệu và một tham chiếu <code>next</code>; thêm đầu/cuối <code>O(1)</code>, xoá cuối <code>O(n)</code>.</span></div>
<div class="kv"><span class="k">Head &amp; tail invariant (bất biến đầu &amp; cuối)</span><span class="v">Quy tắc <code>head</code> luôn trỏ nút đầu, <code>tail</code> luôn trỏ nút cuối, và cả hai bằng <code>null</code> khi danh sách rỗng.</span></div>
<div class="kv"><span class="k">Sentinel / dummy node (nút lính canh / nút giả)</span><span class="v">Nút phụ không mang dữ liệu thật (<code>header</code>, <code>trailer</code>, <code>dummy</code>) giúp xoá sạch các nhánh kiểm tra rỗng và ca biên.</span></div>
<div class="kv"><span class="k">Circular linked list (danh sách liên kết vòng)</span><span class="v">Nút cuối trỏ ngược về nút đầu tạo vòng kín; chỉ cần giữ <code>tail</code> là <code>rotate()</code> đạt <code>O(1)</code>.</span></div>
<div class="kv"><span class="k">In-place algorithm (thuật toán tại chỗ)</span><span class="v">Biến đổi cấu trúc bằng cách nối lại các nút sẵn có với <code>O(1)</code> bộ nhớ phụ, không cấp phát nút dữ liệu mới.</span></div>
<div class="kv"><span class="k">Floyd's cycle detection (thuật toán rùa &amp; thỏ)</span><span class="v">Hai con trỏ chạy tốc độ 1 và 2 để phát hiện chu trình trong <code>O(n)</code> thời gian và <code>O(1)</code> bộ nhớ.</span></div>
<div class="kv"><span class="k">Fail-fast iterator (bộ duyệt báo lỗi ngay)</span><span class="v">Iterator của Java so <code>modCount</code> và ném <code>ConcurrentModificationException</code> nếu danh sách bị sửa trực tiếp lúc đang duyệt.</span></div>
<div class="kv"><span class="k">Right rotation (xoay phải <code>rotateRight</code>)</span><span class="v">Đưa <code>k % n</code> nút cuối lên đầu bằng cách nối vòng tạm <code>last.next = head</code> rồi cắt tại <code>newTail.next = null</code> trong <code>O(n)</code> thời gian và <code>O(1)</code> bộ nhớ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Làm bài PE danh sách liên kết thắng nhờ <strong>giữ bất biến, không nhờ may mắn</strong>: sau mọi thao tác thêm, xoá, đảo, luôn kiểm lại 4 ca rỗng, 1 nút, <code>head</code> và <code>tail</code>.</li>
<li>Trong Java, luôn so sánh nội dung <code>String</code> bằng <code>.equals()</code> — tuyệt đối không dùng <code>==</code> — vì chuỗi đọc từ tệp là các đối tượng tách biệt trên heap.</li>
<li>Đảo đoạn <code>k</code> nút tại chỗ bằng 3 con trỏ (<code>O(k)</code>, <code>O(1)</code> bộ nhớ), phát hiện chu trình Floyd (<code>O(n)</code>, <code>O(1)</code> bộ nhớ) và xoay danh sách sang phải <code>k</code> bước tại chỗ (<code>O(n)</code>, <code>O(1)</code> bộ nhớ) là ba mẫu dùng đi dùng lại ở cả PE lẫn phỏng vấn.</li>
<li>Cặp nút lính canh <code>header</code>/<code>trailer</code> giúp danh sách đôi gọn và ít lỗi, còn giữ đúng con trỏ <code>tail</code> giúp danh sách vòng có <code>addLast</code>, <code>removeFirst</code> và <code>rotate</code> đều trong <code>O(1)</code>.</li>
<li>Với <code>java.util</code>: tránh <code>for (i) linkedList.get(i)</code> (<code>O(n²)</code>), luôn xoá trong lúc duyệt bằng <code>Iterator.remove()</code>, và đóng hộp <code>Integer.valueOf(...)</code> khi xoá theo giá trị trên <code>ArrayList&lt;Integer&gt;</code>. Bước tiếp theo: tự kiểm tra kiến thức với <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-quiz-ch1">Quiz Chương 1</a>.</li>
</ul>
<a class="link-card" href="https://docs.oracle.com/javase/tutorial/collections/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Oracle Java Tutorials — Collections Trail</span><span class="lc-sub">Tài liệu chính thức về giao diện List, đánh đổi giữa ArrayList với LinkedList và cách duyệt an toàn bằng Iterator.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/8/docs/api/java/util/LinkedList.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 8 API — java.util.LinkedList</span><span class="lc-sub">Javadoc chuẩn JDK 8 cho từng phương thức, cơ chế fail-fast iterator và đặc tả cài đặt danh sách liên kết đôi.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se8/html/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Java Language Specification — Java SE 8</span><span class="lc-sub">Đặc tả cú pháp Java 8 để chắc chắn mã PE của bạn luôn biên dịch sạch trên môi trường phòng thi JDK 8.</span></span>
</a>
<a class="link-card" href="https://visualgo.net/en" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">VisuAlgo — Mô phỏng trực quan Linked List</span><span class="lc-sub">Xem từng bước đổi con trỏ của danh sách đơn, đôi và vòng bằng hình động khi cần soi ca biên khó.</span></span>
</a>
</div>
`,
};
