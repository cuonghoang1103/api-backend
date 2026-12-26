/**
 * CSD201 · mã Java của phần đọc bài cốt lõi, nửa đầu (0.1 – 3.1). Khoá = "<bài>/<tên>". Mỗi khoá là một tệp .java chạy được một mình.
 * Chỉ dùng cú pháp Java 8. Chú thích "// English ||| Tiếng Việt": mỗi ngôn ngữ chỉ thấy vế của mình.
 * Kết quả thật nằm ở _ketQuaJava.mjs, tạo lại bằng: node scripts/csd201-chay-java.mjs
 */
const r = String.raw;
export default {
  /* ───────── 0.1 ───────── */
  'gioi/haicach': r`
import java.util.*;

public class TwoWays {
    public static void main(String[] args) {
        int n = 50000;
        List<Integer> list = new ArrayList<>();      // a row of boxes ||| một dãy ô
        Set<Integer> set = new HashSet<>();          // a table with an address for each value ||| bảng có địa chỉ cho từng giá trị
        for (int i = 0; i < n; i++) { list.add(i); set.add(i); }

        long steps = 0;                              // count the boxes we open ||| đếm số ô phải mở
        for (int x : list) { steps++; if (x == 49999) break; }
        System.out.println("list: opened " + steps + " boxes, found = " + list.contains(49999));
        System.out.println("set : went to one address,  found = " + set.contains(49999));
    }
}
`,
  /* ───────── 0.2 ───────── */
  'dieukien/diem': r`
public class PassCheck {
    static String check(double pt, double as, double pe, double fe) {
        double avg = pt * 0.2 + as * 0.2 + pe * 0.3 + fe * 0.3;
        String shown = String.format(java.util.Locale.US, "%.2f", avg);
        if (pt <= 0 || as <= 0 || pe <= 0) return shown + " -> fail: a component is 0";
        if (fe < 4)  return shown + " -> fail: final exam is under 4";
        if (avg < 5) return shown + " -> fail: average is under 5";
        return shown + " -> pass";
    }
    public static void main(String[] args) {
        System.out.println("An  : " + check(6, 7, 4.5, 4.5));
        System.out.println("Binh: " + check(9, 9, 8, 3.5));
        System.out.println("Chi : " + check(8, 9, 0, 8));
        System.out.println("Dung: " + check(5, 6, 3, 5));
    }
}
`,
  /* ───────── 0.4 ───────── */
  'caidat/hello': r`
import java.util.*;

public class Hello {
    public static void main(String[] args) {
        System.out.println("Java " + System.getProperty("java.version"));
        List<String> names = new ArrayList<>();      // generics work ||| generic chạy được
        names.add("An");
        names.add("Binh");
        for (String s : names) System.out.println("Hello " + s);
    }
}
`,
  'caidat/saiten': r`
// this text is saved in a file called Main.java ||| đoạn này được lưu trong tệp tên là Main.java
public class Hello {
    public static void main(String[] args) {
        System.out.println("Hi");
    }
}
`,
  'caidat/thieu': r`
public class Main {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>();
        System.out.println(names.size())
    }
}
`,
  'caidat/thieuimport': r`
public class Main {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>();
        System.out.println(names.size());
    }
}
`,
  /* ───────── 0.3 ───────── */
  'bigo/timnhiphan': r`
public class SearchTrace {
    static int linear(int[] a, int key) {
        int steps = 0;
        for (int i = 0; i < a.length; i++) {
            steps++;
            if (a[i] == key) { System.out.println("linear: found at index " + i + " after " + steps + " looks"); return i; }
        }
        return -1;
    }
    static int binary(int[] a, int key) {
        int lo = 0, hi = a.length - 1, steps = 0;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            steps++;
            System.out.println("look " + steps + ": lo=" + lo + " hi=" + hi + " -> a[" + mid + "] = " + a[mid]);
            if (a[mid] == key) { System.out.println("binary: found at index " + mid + " after " + steps + " looks"); return mid; }
            if (a[mid] < key) lo = mid + 1;          // drop the left half ||| bỏ nửa trái
            else hi = mid - 1;                       // drop the right half ||| bỏ nửa phải
        }
        return -1;
    }
    public static void main(String[] args) {
        int[] a = {2, 5, 8, 12, 16, 23, 38, 41, 56, 60, 72, 85, 91, 94, 97, 99};   // sorted, 16 numbers ||| đã sắp, 16 số
        linear(a, 97);
        binary(a, 97);
    }
}
`,
  'bigo/dem': r`
public class CountSteps {
    static long halving(int n) {                 // O(log n)
        long c = 0;
        for (int i = n; i >= 1; i = i / 2) c++;
        return c;
    }
    static long oneLoop(int n) {                 // O(n)
        long c = 0;
        for (int i = 0; i < n; i++) c++;
        return c;
    }
    static long allPairs(int n) {                // O(n^2): exactly n(n-1)/2 ||| O(n^2): đúng bằng n(n-1)/2
        long c = 0;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++) c++;
        return c;
    }
    public static void main(String[] args) {
        System.out.printf("%8s %10s %10s %14s%n", "n", "halving", "one loop", "all pairs");
        for (int n : new int[]{10, 100, 1000, 2000, 4000, 100000})
            System.out.printf("%8d %10d %10d %14d%n", n, halving(n), oneLoop(n), allPairs(n));
    }
}
`,
  'bigo/do': r`
import java.util.*;

public class DuplicateTiming {
    static boolean byPairs(int[] a) {            // O(n^2)
        for (int i = 0; i < a.length; i++)
            for (int j = i + 1; j < a.length; j++)
                if (a[i] == a[j]) return true;
        return false;
    }
    static boolean bySet(int[] a) {              // O(n) on average ||| O(n) trung bình
        Set<Integer> seen = new HashSet<>();
        for (int x : a) if (!seen.add(x)) return true;
        return false;
    }
    public static void main(String[] args) {
        for (int n : new int[]{20000, 40000, 80000}) {
            int[] a = new int[n];
            for (int i = 0; i < n; i++) a[i] = i;    // no duplicate: the worst case ||| không số nào trùng: trường hợp xấu nhất
            byPairs(a); bySet(a);                    // warm up ||| chạy nháp cho máy "nóng"
            long t0 = System.nanoTime(); byPairs(a);
            long t1 = System.nanoTime(); bySet(a);
            long t2 = System.nanoTime();
            System.out.printf(Locale.US, "n=%6d   pairs %7.1f ms   set %5.1f ms%n", n, (t1 - t0) / 1e6, (t2 - t1) / 1e6);
        }
    }
}
`,
  'bigo/tran': r`
public class Overflow {
    public static void main(String[] args) {
        int n = 100000;
        int wrong = n * n / 2;             // n * n does not fit in an int ||| n * n không vừa trong int
        long right = (long) n * n / 2;
        System.out.println("int : " + wrong);
        System.out.println("long: " + right);
    }
}
`,
  'bigo/loikieu': r`
public class Lossy {
    public static void main(String[] args) {
        long n = 100000;
        int pairs = n * (n - 1) / 2;
        System.out.println(pairs);
    }
}
`,
  'bigo/bt': r`
public class Answers {
    public static void main(String[] args) {
        int n = 1000;
        long a = 0, b = 0, c = 0;
        for (int i = 0; i < n; i++) a++;
        for (int j = 0; j < n; j++) a++;                 // A: one loop after another ||| A: hai vòng nối tiếp
        for (int i = 0; i < n; i++)
            for (int j = 1; j < n; j = j * 2) b++;       // B: inner loop doubles ||| B: vòng trong nhân đôi
        for (int i = 0; i < n; i++)
            for (int j = 0; j < 5; j++) c++;             // C: inner loop is always 5 ||| C: vòng trong luôn là 5
        System.out.println("A = " + a + ", B = " + b + ", C = " + c);
    }
}
`,
  /* ───────── 1.1 ───────── */
  'mang/xay': r`
import java.util.*;

public class MyArrayList {
    private int[] data = new int[4];     // the boxes; 4 at the start ||| các ô nhớ; lúc đầu có 4
    private int size = 0;                // how many boxes are in use ||| đang dùng bao nhiêu ô

    void add(int x) {                    // put at the end ||| thêm vào cuối
        if (size == data.length) grow();
        data[size] = x;
        size++;
    }
    void insert(int index, int x) {      // put in the middle ||| chèn vào giữa
        if (index < 0 || index > size) throw new IndexOutOfBoundsException("index " + index + ", size " + size);
        if (size == data.length) grow();
        for (int i = size; i > index; i--) {
            data[i] = data[i - 1];       // move one box to the right ||| dời một ô sang phải
            show("  shift");
        }
        data[index] = x;
        size++;
    }
    int removeAt(int index) {
        if (index < 0 || index >= size) throw new IndexOutOfBoundsException("index " + index + ", size " + size);
        int old = data[index];
        for (int i = index; i < size - 1; i++) data[i] = data[i + 1];   // close the gap ||| lấp chỗ trống
        size--;
        data[size] = 0;
        return old;
    }
    int get(int index) {
        if (index < 0 || index >= size) throw new IndexOutOfBoundsException("index " + index + ", size " + size);
        return data[index];
    }
    private void grow() {
        data = Arrays.copyOf(data, data.length * 2);    // new bigger array, copy everything ||| mảng mới to hơn, chép hết sang
        show("  grow");
    }
    void show(String what) {
        System.out.printf("%-12s %s size=%d capacity=%d%n", what, Arrays.toString(data), size, data.length);
    }
    public static void main(String[] args) {
        MyArrayList a = new MyArrayList();
        a.show("start");
        a.add(5);  a.show("add 5");
        a.add(7);  a.show("add 7");
        a.add(8);  a.show("add 8");
        a.insert(1, 9);  a.show("insert(1,9)");
        a.add(6);  a.show("add 6");
        System.out.println("removeAt(0) returns " + a.removeAt(0));
        a.show("after remove");
        System.out.println("get(2) = " + a.get(2));
    }
}
`,
  'mang/tang': r`
public class GrowthCost {
    public static void main(String[] args) {
        int n = 10000;
        System.out.println("appends: " + n + ", start capacity 10");
        System.out.println("x2  : copied " + copies(n, 2.0, 0) + " items");
        System.out.println("x1.5: copied " + copies(n, 1.5, 0) + " items");
        System.out.println("+10 : copied " + copies(n, 1.0, 10) + " items");
    }
    static long copies(int n, double times, int plus) {
        long copied = 0;
        int cap = 10;
        for (int size = 0; size < n; size++) {
            if (size == cap) { copied += size; cap = (int) (cap * times) + plus; }
        }
        return copied;
    }
}
`,
  'mang/loichiso': r`
public class OffByOne {
    public static void main(String[] args) {
        int[] a = {5, 7, 8};
        for (int i = 0; i <= a.length; i++)      // <= is wrong: the last index is 2 ||| <= là sai: chỉ số cuối là 2
            System.out.println(a[i]);
    }
}
`,
  'mang/loikieu': r`
import java.util.*;

public class NoPrimitive {
    public static void main(String[] args) {
        List<int> a = new ArrayList<>();
        a.add(5);
    }
}
`,
  'mang/loixoa': r`
import java.util.*;

public class RemoveInLoop {
    public static void main(String[] args) {
        List<Integer> a = new ArrayList<>(Arrays.asList(4, 7, 6, 9));
        for (Integer x : a)
            if (x % 2 == 0) a.remove(x);         // changes the list while the loop walks on it ||| sửa danh sách khi vòng lặp đang đi trên nó
        System.out.println(a);
    }
}
`,
  'mang/suaxoa': r`
import java.util.*;

public class RemoveRight {
    public static void main(String[] args) {
        List<Integer> a = new ArrayList<>(Arrays.asList(4, 7, 6, 9));
        a.removeIf(x -> x % 2 == 0);             // Java 8 ||| có từ Java 8
        System.out.println(a);

        List<Integer> b = new ArrayList<>(Arrays.asList(10, 20, 30));
        b.remove(1);                             // int: remove the item at index 1 ||| int: xoá phần tử ở chỉ số 1
        System.out.println(b);
        b.remove(Integer.valueOf(30));           // object: remove the value 30 ||| đối tượng: xoá giá trị 30
        System.out.println(b);
    }
}
`,
  'mang/bt': r`
import java.util.*;

public class MoveZeros {
    static void moveZeros(int[] a) {
        int write = 0;                           // next place for a non-zero ||| chỗ kế tiếp dành cho số khác 0
        for (int read = 0; read < a.length; read++) {
            if (a[read] != 0) {
                int t = a[write]; a[write] = a[read]; a[read] = t;
                write++;
            }
            System.out.println("read=" + read + " write=" + write + " " + Arrays.toString(a));
        }
    }
    public static void main(String[] args) { moveZeros(new int[]{0, 3, 0, 5, 8}); }
}
`,
  /* ───────── 1.2 ───────── */
  'lk/xay': r`
public class MyLinkedList {
    static class Node {
        int data;
        Node next;                               // the address of the next node, or null ||| địa chỉ của nút kế, hoặc null
        Node(int data) { this.data = data; }
    }
    Node head, tail;

    void addFirst(int x) {
        Node n = new Node(x);
        n.next = head;                           // 1. new node looks at the old first ||| 1. nút mới trỏ tới nút đầu cũ
        head = n;                                // 2. head moves to the new node ||| 2. head chuyển sang nút mới
        if (tail == null) tail = n;
    }
    void addLast(int x) {
        Node n = new Node(x);
        if (head == null) { head = tail = n; return; }     // empty list ||| danh sách rỗng
        tail.next = n;
        tail = n;
    }
    boolean insertAfter(int key, int x) {
        Node p = head;
        while (p != null && p.data != key) p = p.next;     // walk to the node ||| đi tới nút cần tìm
        if (p == null) return false;
        Node n = new Node(x);
        n.next = p.next;                         // 1. first connect the new node ||| 1. nối nút mới trước
        p.next = n;                              // 2. then change p ||| 2. rồi mới đổi p
        if (p == tail) tail = n;
        return true;
    }
    boolean remove(int key) {
        Node prev = null, cur = head;
        while (cur != null && cur.data != key) { prev = cur; cur = cur.next; }
        if (cur == null) return false;
        if (prev == null) head = cur.next;       // removing the first node ||| xoá nút đầu
        else prev.next = cur.next;               // jump over cur ||| nhảy qua cur
        if (cur == tail) tail = prev;            // removing the last node ||| xoá nút cuối
        return true;
    }
    void reverse() {
        Node prev = null, cur = head;
        tail = head;
        while (cur != null) {
            Node next = cur.next;                // keep the rest before cutting ||| giữ phần còn lại trước khi cắt
            cur.next = prev;                     // turn the arrow back ||| quay mũi tên lại
            prev = cur;
            cur = next;
            System.out.println("   done: " + text(prev) + "   left: " + text(cur));
        }
        head = prev;
    }
    static String text(Node p) {
        StringBuilder sb = new StringBuilder();
        for (; p != null; p = p.next) sb.append(p.data).append(" -> ");
        return sb.append("null").toString();
    }
    public static void main(String[] args) {
        MyLinkedList a = new MyLinkedList();
        System.out.println("start           " + text(a.head));
        a.addLast(7);        System.out.println("addLast 7       " + text(a.head));
        a.addLast(9);        System.out.println("addLast 9       " + text(a.head));
        a.addFirst(4);       System.out.println("addFirst 4      " + text(a.head));
        a.insertAfter(7, 3); System.out.println("insertAfter 7,3 " + text(a.head));
        a.remove(4);         System.out.println("remove 4 (head) " + text(a.head));
        a.remove(9);         System.out.println("remove 9 (tail) " + text(a.head) + "   tail=" + a.tail.data);
        a.addLast(5);        System.out.println("addLast 5       " + text(a.head));
        System.out.println("reverse:");
        a.reverse();
        System.out.println("result          " + text(a.head));
    }
}
`,
  'lk/doi': r`
public class DoubleAndCircular {
    static class Node {
        String data; Node prev, next;
        Node(String d) { data = d; }
    }
    static void link(Node a, Node b) { a.next = b; b.prev = a; }

    public static void main(String[] args) {
        Node a = new Node("A"), b = new Node("B"), c = new Node("C");
        link(a, b); link(b, c);                          // doubly: A <-> B <-> C ||| đôi: A <-> B <-> C

        // remove b: we hold only b, and we do not walk ||| xoá b: chỉ cầm b trong tay, không phải đi tìm
        b.prev.next = b.next;
        b.next.prev = b.prev;
        System.out.println("forward : " + a.data + " -> " + a.next.data);
        System.out.println("backward: " + c.data + " -> " + c.prev.data);

        link(a, b); link(b, c); link(c, a);              // circular: the last points to the first ||| vòng: nút cuối trỏ về nút đầu
        Node turn = a;
        for (int i = 1; i <= 7; i++) {
            System.out.print(turn.data + " ");
            turn = turn.next;                            // never null ||| không bao giờ null
        }
        System.out.println();
    }
}
`,
  'lk/loinull': r`
public class NullHead {
    static class Node { int data; Node next; }
    static Node head = null;                     // empty list ||| danh sách rỗng

    static int last() {
        while (head.next != null) head = head.next;
        return head.data;
    }
    public static void main(String[] args) {
        System.out.println(last());
    }
}
`,
  'lk/loithutu': r`
public class WrongOrder {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    public static void main(String[] args) {
        Node p = new Node(1);
        p.next = new Node(2);
        Node n = new Node(9);
        p.next = n;                              // wrong order: node 2 is lost here ||| sai thứ tự: mất nút 2 ở đây
        n.next = p.next;                         // now n points to itself ||| giờ n trỏ vào chính nó
        Node cur = p;
        for (int i = 0; i < 6; i++) {            // stop after 6 steps, or it never ends ||| dừng sau 6 bước, nếu không sẽ chạy mãi
            System.out.print(cur.data + " -> ");
            cur = cur.next;
        }
        System.out.println("...");
    }
}
`,
  'lk/lru': r`
import java.util.*;

public class SmallCache {
    public static void main(String[] args) {
        // true = keep the order of last use ||| true = giữ thứ tự theo lần dùng gần nhất
        Map<Integer, String> cache = new LinkedHashMap<Integer, String>(16, 0.75f, true) {
            @Override protected boolean removeEldestEntry(Map.Entry<Integer, String> e) { return size() > 3; }
        };
        cache.put(1, "An"); cache.put(2, "Binh"); cache.put(3, "Chi");
        System.out.println(cache);
        cache.get(1);                            // 1 was used just now ||| 1 vừa được dùng
        System.out.println(cache);
        cache.put(4, "Dung");                    // full: the one unused for longest goes ||| đầy: bỏ người lâu nhất không dùng
        System.out.println(cache);
    }
}
`,
  'lk/bt': r`
public class Middle {
    static class Node { int data; Node next; Node(int d, Node n) { data = d; next = n; } }
    static int middle(Node head) {
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;                    // one step ||| một bước
            fast = fast.next.next;               // two steps ||| hai bước
        }
        return slow.data;
    }
    public static void main(String[] args) {
        Node five = new Node(1, new Node(2, new Node(3, new Node(4, new Node(5, null)))));
        Node four = new Node(1, new Node(2, new Node(3, new Node(4, null))));
        System.out.println(middle(five) + " " + middle(four));
    }
}
`,
  /* ───────── 2.1 ───────── */
  'sq/xay': r`
import java.util.*;

public class StackAndQueue {
    static class IntStack {
        int[] a = new int[4]; int size = 0;
        void push(int x) { if (size == a.length) a = Arrays.copyOf(a, size * 2); a[size++] = x; }
        int pop() { if (size == 0) throw new NoSuchElementException("stack is empty"); return a[--size]; }
        int peek() { if (size == 0) throw new NoSuchElementException("stack is empty"); return a[size - 1]; }
        public String toString() { return Arrays.toString(Arrays.copyOf(a, size)) + " <- top"; }
    }
    static class IntQueue {                      // a ring of 4 boxes ||| vòng tròn 4 ô
        int[] a = new int[4]; int front = 0, size = 0;
        boolean enqueue(int x) {
            if (size == a.length) return false;  // full ||| đầy
            a[(front + size) % a.length] = x;    // % brings us back to box 0 ||| % đưa ta quay về ô 0
            size++;
            return true;
        }
        int dequeue() {
            if (size == 0) throw new NoSuchElementException("queue is empty");
            int x = a[front];
            a[front] = 0;
            front = (front + 1) % a.length;
            size--;
            return x;
        }
        public String toString() { return Arrays.toString(a) + " front=" + front + " size=" + size; }
    }
    public static void main(String[] args) {
        IntStack s = new IntStack();
        s.push(1); System.out.println("push 1   " + s);
        s.push(2); System.out.println("push 2   " + s);
        s.push(3); System.out.println("push 3   " + s);
        System.out.println("pop -> " + s.pop() + " " + s);
        System.out.println("pop -> " + s.pop() + " " + s);
        System.out.println("---");
        IntQueue q = new IntQueue();
        for (int x = 1; x <= 4; x++) { q.enqueue(x); System.out.println("enqueue " + x + "    " + q); }
        System.out.println("enqueue 5 -> " + q.enqueue(5));
        System.out.println("dequeue -> " + q.dequeue() + " " + q);
        System.out.println("dequeue -> " + q.dequeue() + " " + q);
        q.enqueue(5); System.out.println("enqueue 5    " + q);
    }
}
`,
  'sq/ngoac': r`
import java.util.*;

public class Brackets {
    static boolean ok(String s) {
        Deque<Character> open = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') open.push(c);
            else {
                if (open.isEmpty()) return false;            // closes nothing ||| đóng mà không có gì mở
                char o = open.pop();
                boolean pair = (o == '(' && c == ')') || (o == '[' && c == ']') || (o == '{' && c == '}');
                if (!pair) return false;                     // wrong kind ||| sai loại
            }
            System.out.println("  read " + c + "   stack (top first) " + open);
        }
        return open.isEmpty();                               // something may still be open ||| có thể còn dấu chưa đóng
    }
    public static void main(String[] args) {
        System.out.println(ok("{[()]}"));
        System.out.println(ok("([)]"));
    }
}
`,
  'sq/loirong': r`
import java.util.*;

public class EmptyPop {
    public static void main(String[] args) {
        Deque<Integer> stack = new ArrayDeque<>();
        System.out.println("poll: " + stack.poll());         // null, no error ||| null, không lỗi
        System.out.println("pop : " + stack.pop());          // throws ||| ném lỗi
    }
}
`,
  'sq/loitruutuong': r`
import java.util.*;

public class NewQueue {
    public static void main(String[] args) {
        Queue<Integer> q = new Queue<>();
        q.add(1);
    }
}
`,
  'sq/loinull': r`
import java.util.*;

public class NullItem {
    public static void main(String[] args) {
        Deque<String> q = new ArrayDeque<>();
        q.add(null);
    }
}
`,
  'sq/viecnen': r`
import java.util.concurrent.*;

public class MailQueue {
    public static void main(String[] args) throws Exception {
        BlockingQueue<String> jobs = new ArrayBlockingQueue<>(2);    // at most 2 waiting ||| tối đa 2 việc chờ
        // the web request only puts a job in the queue ||| lượt gọi web chỉ bỏ việc vào hàng đợi
        System.out.println("mail to An   accepted: " + jobs.offer("An"));
        System.out.println("mail to Binh accepted: " + jobs.offer("Binh"));
        System.out.println("mail to Chi  accepted: " + jobs.offer("Chi"));

        Thread worker = new Thread(() -> {                           // another thread does the slow part ||| luồng khác làm phần chậm
            String who;
            while ((who = jobs.poll()) != null) System.out.println("  worker: sent to " + who);
        });
        worker.start();
        worker.join();
    }
}
`,
  'sq/bt': r`
import java.util.*;

public class TwoStackQueue {
    static Deque<Integer> in = new ArrayDeque<>(), out = new ArrayDeque<>();
    static void enqueue(int x) { in.push(x); }
    static int dequeue() {
        if (out.isEmpty()) while (!in.isEmpty()) out.push(in.pop());   // pouring reverses the order ||| đổ sang thì thứ tự bị đảo lại
        return out.pop();
    }
    public static void main(String[] args) {
        enqueue(1); enqueue(2); enqueue(3);
        System.out.print(dequeue() + " ");
        enqueue(4);
        System.out.println(dequeue() + " " + dequeue() + " " + dequeue());
    }
}
`,
  /* ───────── 2.5 ───────── */
  'heap/xay': r`
import java.util.*;

public class MinHeap {
    private int[] a = new int[8];
    private int size = 0;

    void add(int x) {
        if (size == a.length) a = Arrays.copyOf(a, size * 2);
        a[size] = x;                             // 1. put it in the first free box ||| 1. đặt vào ô trống đầu tiên
        int i = size++;
        System.out.println("add " + x + "      " + this);
        while (i > 0 && a[(i - 1) / 2] > a[i]) { // 2. smaller than its parent? go up ||| 2. nhỏ hơn cha? đi lên
            swap(i, (i - 1) / 2);
            i = (i - 1) / 2;
            System.out.println("   up      " + this);
        }
    }
    int poll() {
        if (size == 0) throw new NoSuchElementException("heap is empty");
        int min = a[0];
        a[0] = a[--size];                        // 1. the last item sits in the root ||| 1. đưa phần tử cuối lên gốc
        a[size] = 0;
        System.out.println("poll -> " + min + "  " + this);
        int i = 0;
        while (2 * i + 1 < size) {               // 2. while it has a child ||| 2. khi còn có con
            int c = 2 * i + 1;
            if (c + 1 < size && a[c + 1] < a[c]) c++;      // the smaller child ||| chọn con nhỏ hơn
            if (a[i] <= a[c]) break;
            swap(i, c);
            i = c;
            System.out.println("   down    " + this);
        }
        return min;
    }
    private void swap(int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }
    public String toString() { return Arrays.toString(Arrays.copyOf(a, size)); }

    public static void main(String[] args) {
        MinHeap h = new MinHeap();
        for (int x : new int[]{5, 8, 3, 9, 1}) h.add(x);
        System.out.println("order out: " + h.poll() + " " + h.poll() + " " + h.poll());
    }
}
`,
  'heap/viec': r`
import java.util.*;

public class NextJob {
    static class Job {
        String name; int dueMinute;
        Job(String name, int dueMinute) { this.name = name; this.dueMinute = dueMinute; }
    }
    public static void main(String[] args) {
        PriorityQueue<Job> q = new PriorityQueue<>(Comparator.comparingInt((Job j) -> j.dueMinute));
        q.add(new Job("send invoice", 30));
        q.add(new Job("remind customer", 5));
        q.add(new Job("clean temp files", 60));
        q.add(new Job("retry payment", 10));
        int now = 12;
        // look at the root only: if it is not due, nobody is ||| chỉ nhìn gốc: gốc chưa tới giờ thì không việc nào tới giờ
        while (!q.isEmpty() && q.peek().dueMinute <= now)
            System.out.println("run at minute " + now + ": " + q.poll().name);
        System.out.println("next: " + q.peek().name + " at minute " + q.peek().dueMinute);
    }
}
`,
  'heap/topk': r`
import java.util.*;

public class TopK {
    public static void main(String[] args) {
        int[] sold = {12, 45, 7, 80, 33, 61, 5, 99, 20};
        int k = 3;
        PriorityQueue<Integer> best = new PriorityQueue<>();     // smallest of the best on top ||| đỉnh là số nhỏ nhất trong nhóm giỏi nhất
        for (int x : sold) {
            best.add(x);
            if (best.size() > k) best.poll();                    // throw away the weakest ||| bỏ số yếu nhất
        }
        List<Integer> result = new ArrayList<>(best);
        result.sort(Comparator.reverseOrder());
        System.out.println("top " + k + ": " + result);
    }
}
`,
  'heap/loisosanh': r`
import java.util.*;

public class NoCompare {
    static class Job { int due; Job(int due) { this.due = due; } }
    public static void main(String[] args) {
        PriorityQueue<Job> q = new PriorityQueue<>();
        q.add(new Job(5));
        q.add(new Job(3));
    }
}
`,
  'heap/loiin': r`
import java.util.*;

public class PrintHeap {
    public static void main(String[] args) {
        PriorityQueue<Integer> q = new PriorityQueue<>(Arrays.asList(5, 8, 3, 9, 1));
        System.out.println("printed : " + q);                    // the array, not a sorted list ||| là mảng bên trong, không phải danh sách đã sắp
        System.out.print("polled  : ");
        while (!q.isEmpty()) System.out.print(q.poll() + " ");
        System.out.println();
        // subtraction overflows ||| phép trừ bị tràn số
        PriorityQueue<Integer> bad = new PriorityQueue<>((x, y) -> x - y);
        bad.add(2000000000); bad.add(-2000000000);
        System.out.println("x - y   : first out is " + bad.poll());
        PriorityQueue<Integer> good = new PriorityQueue<>((x, y) -> Integer.compare(x, y));
        good.add(2000000000); good.add(-2000000000);
        System.out.println("compare : first out is " + good.poll());
    }
}
`,
  'heap/bt': r`
import java.util.*;

public class IsHeap {
    static boolean isMinHeap(int[] a) {
        for (int i = 1; i < a.length; i++)
            if (a[(i - 1) / 2] > a[i]) return false;
        return true;
    }
    public static void main(String[] args) {
        System.out.println(isMinHeap(new int[]{1, 4, 2, 9, 5, 3}) + " " + isMinHeap(new int[]{1, 4, 2, 3, 5}));
        PriorityQueue<Integer> q = new PriorityQueue<>(Arrays.asList(4, 3, 2, 6));
        int cost = 0;
        while (q.size() > 1) { int s = q.poll() + q.poll(); cost += s; q.add(s); }
        System.out.println("ropes: " + cost);
    }
}
`,
  /* ───────── 3.1 ───────── */
  'dq/giaithua': r`
public class FactTrace {
    static long fact(int n, String pad) {
        System.out.println(pad + "call fact(" + n + ")");
        if (n <= 1) {                                        // base case: stop ||| ca cơ sở: dừng
            System.out.println(pad + "return 1");
            return 1;
        }
        long smaller = fact(n - 1, pad + "    ");            // wait for the smaller problem ||| đợi bài toán nhỏ hơn
        long result = n * smaller;
        System.out.println(pad + "return " + n + " * " + smaller + " = " + result);
        return result;
    }
    public static void main(String[] args) {
        System.out.println("answer: " + fact(4, ""));
    }
}
`,
  'dq/fib': r`
public class FibCount {
    static long calls;
    static long slow(int n) {
        calls++;
        if (n <= 1) return n;
        return slow(n - 1) + slow(n - 2);
    }
    static long fast(int n, long[] memo) {
        calls++;
        if (n <= 1) return n;
        if (memo[n] != 0) return memo[n];                    // already known ||| đã tính rồi
        memo[n] = fast(n - 1, memo) + fast(n - 2, memo);
        return memo[n];
    }
    static long loop(int n) {                                // no recursion at all ||| không đệ quy
        long a = 0, b = 1;
        for (int i = 0; i < n; i++) { long t = a + b; a = b; b = t; }
        return a;
    }
    public static void main(String[] args) {
        for (int n : new int[]{5, 10, 20, 30, 40}) {
            calls = 0; long v = slow(n);              long c1 = calls;
            calls = 0; fast(n, new long[n + 1]);      long c2 = calls;
            System.out.printf("fib(%2d) = %-10d slow: %9d calls   memo: %3d calls   loop gives %d%n", n, v, c1, c2, loop(n));
        }
    }
}
`,
  'dq/loitran': r`
public class NoBase {
    static int count(int n) {
        return 1 + count(n - 1);                 // nothing stops it ||| không có gì dừng nó lại
    }
    public static void main(String[] args) {
        System.out.println(count(5));
    }
}
`,
  'dq/loithieu': r`
public class NoReturn {
    static int sum(int n) {
        if (n == 0) return 0;
        int s = sum(n - 1) + n;
    }
}
`,
  'dq/tranint': r`
public class FactOverflow {
    static int factInt(int n)   { return n <= 1 ? 1 : n * factInt(n - 1); }
    static long factLong(int n) { return n <= 1 ? 1 : n * factLong(n - 1); }
    public static void main(String[] args) {
        System.out.println("12! int  = " + factInt(12) + "   long = " + factLong(12));
        System.out.println("13! int  = " + factInt(13) + "  long = " + factLong(13));
        System.out.println("21! long = " + factLong(21));
    }
}
`,
  'dq/thumuc': r`
import java.util.*;

public class FolderSize {
    static class Item {
        String name; int size; List<Item> children = new ArrayList<>();
        Item(String name, int size, Item... kids) { this.name = name; this.size = size; children.addAll(Arrays.asList(kids)); }
    }
    static int total(Item it) {
        int sum = it.size;                                   // a file has no child, so this is the base case ||| tệp không có con, đó chính là ca cơ sở
        for (Item c : it.children) sum += total(c);
        return sum;
    }
    public static void main(String[] args) {
        Item root = new Item("project", 0,
            new Item("readme.md", 3),
            new Item("src", 0, new Item("App.java", 10), new Item("User.java", 7)),
            new Item("logs", 0, new Item("old", 0, new Item("jan.log", 40))));
        System.out.println("total = " + total(root) + " KB");
    }
}
`,
  'dq/bt': r`
public class RecursionAnswers {
    static int sumDigits(int n)  { return n < 10 ? n : n % 10 + sumDigits(n / 10); }
    static boolean palin(String s) {
        if (s.length() <= 1) return true;
        return s.charAt(0) == s.charAt(s.length() - 1) && palin(s.substring(1, s.length() - 1));
    }
    static int multiplies = 0;
    static long power(long x, int n) {
        if (n == 0) return 1;
        long half = power(x, n / 2);
        multiplies++;
        if (n % 2 == 0) return half * half;
        multiplies++;
        return half * half * x;
    }
    public static void main(String[] args) {
        System.out.println(sumDigits(2026) + " " + palin("level") + " " + palin("java"));
        System.out.println(power(2, 30) + " using " + multiplies + " multiplications");
    }
}
`,
};
