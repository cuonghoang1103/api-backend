/** CSD201 · mã Java của phần đọc bài cốt lõi, nửa sau (4.1 – 8.1). Quy ước xem đầu tệp _java1.mjs. */
const r = String.raw;
export default {
  /* ───────── 4.1 ───────── */
  'cay/duyet': r`
import java.util.*;

public class TreeWalk {
    static class Node {
        int data; Node left, right;
        Node(int data) { this.data = data; }
        Node(int data, Node left, Node right) { this.data = data; this.left = left; this.right = right; }
    }
    static void pre(Node n, List<Integer> out) {
        if (n == null) return;                   // empty tree: nothing to do ||| cây rỗng: không có gì để làm
        out.add(n.data);
        pre(n.left, out);
        pre(n.right, out);
    }
    static void in(Node n, List<Integer> out) {
        if (n == null) return;
        in(n.left, out);
        out.add(n.data);
        in(n.right, out);
    }
    static void post(Node n, List<Integer> out) {
        if (n == null) return;
        post(n.left, out);
        post(n.right, out);
        out.add(n.data);
    }
    static void level(Node root) {
        if (root == null) return;
        Queue<Node> q = new ArrayDeque<>();
        q.add(root);
        while (!q.isEmpty()) {
            Node n = q.remove();                 // take the oldest ||| lấy nút vào trước nhất
            if (n.left != null)  q.add(n.left);
            if (n.right != null) q.add(n.right);
            StringBuilder wait = new StringBuilder();
            for (Node w : q) wait.append(w.data).append(' ');
            System.out.println("  visit " + n.data + "   waiting: " + wait);
        }
    }
    static int count(Node n)  { return n == null ? 0 : 1 + count(n.left) + count(n.right); }
    static int height(Node n) { return n == null ? -1 : 1 + Math.max(height(n.left), height(n.right)); }

    public static void main(String[] args) {
        Node root = new Node(8,
            new Node(3, new Node(1), new Node(6)),
            new Node(10, null, new Node(14)));
        List<Integer> a = new ArrayList<>(), b = new ArrayList<>(), c = new ArrayList<>();
        pre(root, a); in(root, b); post(root, c);
        System.out.println("pre-order  " + a);
        System.out.println("in-order   " + b);
        System.out.println("post-order " + c);
        System.out.println("level-order:");
        level(root);
        System.out.println("nodes = " + count(root) + ", height = " + height(root));
    }
}
`,
  'cay/loinull': r`
public class NoNullCheck {
    static class Node { int data; Node left, right; Node(int d) { data = d; } }
    static void in(Node n) {
        in(n.left);                              // the line "if (n == null) return;" is missing ||| thiếu dòng "if (n == null) return;"
        System.out.println(n.data);
        in(n.right);
    }
    public static void main(String[] args) { in(new Node(8)); }
}
`,
  'cay/loibien': r`
public class CountWrong {
    static class Node { int data; Node left, right; Node(int d) { data = d; } }
    static void count(Node n, int total) {
        if (n == null) return;
        total++;                                 // changes a private copy ||| chỉ đổi bản sao riêng của lần gọi này
        count(n.left, total);
        count(n.right, total);
    }
    public static void main(String[] args) {
        Node root = new Node(8); root.left = new Node(3); root.right = new Node(10);
        int total = 0;
        count(root, total);
        System.out.println("total = " + total);
    }
}
`,
  'cay/danhmuc': r`
import java.util.*;

public class CategoryTree {
    static class Cat {
        int id; Integer parentId; String name; List<Cat> children = new ArrayList<>();
        Cat(int id, Integer parentId, String name) { this.id = id; this.parentId = parentId; this.name = name; }
    }
    static void print(Cat c, String pad) {       // pre-order: parent first ||| pre-order: cha trước, con sau
        System.out.println(pad + c.name);
        for (Cat child : c.children) print(child, pad + "  ");
    }
    public static void main(String[] args) {
        // rows as they come from the table category(id, parent_id, name) ||| các dòng lấy từ bảng category(id, parent_id, name)
        List<Cat> rows = Arrays.asList(new Cat(4, 2, "Laptop"), new Cat(1, null, "Shop"),
            new Cat(2, 1, "Electronics"), new Cat(3, 1, "Books"), new Cat(5, 2, "Phone"));
        Map<Integer, Cat> byId = new HashMap<>();
        for (Cat c : rows) byId.put(c.id, c);
        Cat root = null;
        for (Cat c : rows) {
            if (c.parentId == null) root = c;
            else byId.get(c.parentId).children.add(c);       // hang the child under its parent ||| treo con vào dưới cha
        }
        print(root, "");
    }
}
`,
  'cay/bt': r`
public class TreeAnswers {
    static class Node { int data; Node left, right; Node(int d, Node l, Node r) { data = d; left = l; right = r; } }
    static int leaves(Node n) {
        if (n == null) return 0;
        if (n.left == null && n.right == null) return 1;
        return leaves(n.left) + leaves(n.right);
    }
    static int max(Node n) { return n == null ? Integer.MIN_VALUE : Math.max(n.data, Math.max(max(n.left), max(n.right))); }
    static Node mirror(Node n) { return n == null ? null : new Node(n.data, mirror(n.right), mirror(n.left)); }
    static String in(Node n) { return n == null ? "" : in(n.left) + n.data + " " + in(n.right); }
    public static void main(String[] args) {
        Node root = new Node(8, new Node(3, new Node(1, null, null), new Node(6, null, null)), new Node(10, null, new Node(14, null, null)));
        System.out.println("leaves=" + leaves(root) + " max=" + max(root) + " mirror in-order: " + in(mirror(root)));
    }
}
`,
  /* ───────── 4.4 ───────── */
  'bst/xay': r`
public class MyBst {
    static class Node { int key; Node left, right; Node(int key) { this.key = key; } }
    Node root;

    void insert(int key) {
        StringBuilder path = new StringBuilder();
        root = insert(root, key, path);
        System.out.printf("insert %-3d path: %-18s tree: %s%n", key, path, show(root));
    }
    private Node insert(Node n, int key, StringBuilder path) {
        if (n == null) return new Node(key);                 // the empty place we were looking for ||| chỗ trống cần tìm
        path.append(n.key).append(key < n.key ? " left " : " right ");
        if (key < n.key)      n.left  = insert(n.left, key, path);
        else if (key > n.key) n.right = insert(n.right, key, path);
        return n;                                            // same key: ignore ||| trùng khoá: bỏ qua
    }
    boolean contains(int key) {
        Node n = root;
        while (n != null) {
            System.out.print("  look at " + n.key);
            if (key == n.key) { System.out.println("  found"); return true; }
            n = key < n.key ? n.left : n.right;
        }
        System.out.println("  null: not here");
        return false;
    }
    void delete(int key) {
        root = delete(root, key);
        System.out.printf("delete %-3d %24s tree: %s%n", key, "", show(root));
    }
    private Node delete(Node n, int key) {
        if (n == null) return null;
        if (key < n.key)      n.left  = delete(n.left, key);
        else if (key > n.key) n.right = delete(n.right, key);
        else {
            if (n.left == null)  return n.right;             // no child, or only a right child ||| không con, hoặc chỉ có con phải
            if (n.right == null) return n.left;              // only a left child ||| chỉ có con trái
            Node s = n.right;                                // two children: smallest key on the right ||| hai con: khoá nhỏ nhất bên phải
            while (s.left != null) s = s.left;
            n.key = s.key;
            n.right = delete(n.right, s.key);
        }
        return n;
    }
    static String show(Node n) {                             // key(left,right)
        if (n == null) return "-";
        if (n.left == null && n.right == null) return "" + n.key;
        return n.key + "(" + show(n.left) + "," + show(n.right) + ")";
    }
    static String sorted(Node n) { return n == null ? "" : sorted(n.left) + n.key + " " + sorted(n.right); }

    public static void main(String[] args) {
        MyBst t = new MyBst();
        for (int k : new int[]{50, 30, 70, 20, 40, 60, 80}) t.insert(k);
        System.out.println("in-order: " + sorted(t.root));
        System.out.println("contains(60)?"); t.contains(60);
        System.out.println("contains(45)?"); t.contains(45);
        t.delete(20);                                        // a leaf ||| nút lá
        t.delete(30);                                        // one child ||| một con
        t.delete(50);                                        // two children ||| hai con
        System.out.println("in-order: " + sorted(t.root));
    }
}
`,
  'bst/suybien': r`
import java.util.*;

public class HeightTest {
    static class Node { int key; Node left, right; Node(int k) { key = k; } }
    static int heightAfter(List<Integer> keys) {
        Node root = null; int height = -1;
        for (int k : keys) {
            Node p = null, n = root; int depth = 0;
            while (n != null) { p = n; n = k < n.key ? n.left : n.right; depth++; }
            Node x = new Node(k);
            if (p == null) root = x; else if (k < p.key) p.left = x; else p.right = x;
            height = Math.max(height, depth);
        }
        return height;
    }
    public static void main(String[] args) {
        System.out.printf("%7s %14s %14s %16s%n", "n", "sorted input", "shuffled", "best possible");
        for (int n : new int[]{100, 1000, 10000}) {
            List<Integer> keys = new ArrayList<>();
            for (int i = 1; i <= n; i++) keys.add(i);
            int sorted = heightAfter(keys);
            Collections.shuffle(keys, new Random(1));
            int best = 31 - Integer.numberOfLeadingZeros(n); // floor(log2 n)
            System.out.printf("%7d %14d %14d %16d%n", n, sorted, heightAfter(keys), best);
        }
    }
}
`,
  'bst/loigan': r`
public class LostNode {
    static class Node { int key; Node left, right; Node(int k) { key = k; } }
    static void insert(Node n, int key) {
        if (n == null) { n = new Node(key); return; }        // only the local variable changes ||| chỉ biến cục bộ bị đổi
        if (key < n.key) insert(n.left, key); else insert(n.right, key);
    }
    public static void main(String[] args) {
        Node root = new Node(50);
        insert(root, 30);
        System.out.println("root.left = " + root.left);
    }
}
`,
  'bst/loichuoi': r`
public class CompareText {
    static class Node { String key; Node left, right; }
    static Node next(Node n, String key) {
        return key < n.key ? n.left : n.right;
    }
}
`,
  'bst/treemap': r`
import java.util.*;

public class ShippingFee {
    public static void main(String[] args) {
        TreeMap<Integer, Integer> feeFromGram = new TreeMap<>();     // from this weight up -> fee ||| từ mức cân này trở lên -> phí
        feeFromGram.put(0, 15000);
        feeFromGram.put(1000, 22000);
        feeFromGram.put(3000, 35000);
        for (int gram : new int[]{250, 1000, 2999, 8000})
            System.out.println(gram + " g -> " + feeFromGram.floorEntry(gram).getValue());
        System.out.println("levels between 500 and 3000 g: " + feeFromGram.subMap(500, true, 3000, true));
        System.out.println("next level after 1000 g: " + feeFromGram.higherKey(1000));
    }
}
`,
  'bst/bt': r`
public class BstAnswers {
    static class Node { int key; Node left, right; Node(int k, Node l, Node r) { key = k; left = l; right = r; } }
    static boolean valid(Node n, long low, long high) {
        if (n == null) return true;
        if (n.key <= low || n.key >= high) return false;
        return valid(n.left, low, n.key) && valid(n.right, n.key, high);
    }
    static int countRange(Node n, int lo, int hi) {
        if (n == null) return 0;
        if (n.key < lo) return countRange(n.right, lo, hi);      // the whole left side is too small ||| cả nhánh trái đều quá nhỏ
        if (n.key > hi) return countRange(n.left, lo, hi);
        return 1 + countRange(n.left, lo, hi) + countRange(n.right, lo, hi);
    }
    public static void main(String[] args) {
        Node bad  = new Node(50, new Node(30, null, new Node(60, null, null)), new Node(70, null, null));
        Node good = new Node(50, new Node(30, new Node(20, null, null), new Node(40, null, null)), new Node(70, new Node(60, null, null), new Node(80, null, null)));
        System.out.println(valid(bad, Long.MIN_VALUE, Long.MAX_VALUE) + " " + valid(good, Long.MIN_VALUE, Long.MAX_VALUE));
        System.out.println("keys in [35, 65]: " + countRange(good, 35, 65));
    }
}
`,
  /* ───────── 5.1 ───────── */
  'dt/duyet': r`
import java.util.*;

public class GraphWalk {
    private final int n;
    private final List<List<Integer>> adj = new ArrayList<>();   // adj.get(u) = neighbours of u ||| adj.get(u) = các đỉnh kề u

    GraphWalk(int n) { this.n = n; for (int i = 0; i < n; i++) adj.add(new ArrayList<>()); }

    void addEdge(int u, int v) { adj.get(u).add(v); adj.get(v).add(u); }   // undirected: both ways ||| vô hướng: ghi cả hai chiều

    int[] bfs(int start) {
        int[] dist = new int[n];
        Arrays.fill(dist, -1);                               // -1 = not visited ||| -1 = chưa thăm
        Queue<Integer> q = new ArrayDeque<>();
        dist[start] = 0;
        q.add(start);
        while (!q.isEmpty()) {
            int u = q.remove();
            for (int v : adj.get(u))
                if (dist[v] == -1) {                         // mark when we add, not when we take out ||| đánh dấu lúc đưa vào, không đợi lúc lấy ra
                    dist[v] = dist[u] + 1;
                    q.add(v);
                }
            System.out.println("  take " + u + "  queue " + q + "  dist " + Arrays.toString(dist));
        }
        return dist;
    }
    void dfs(int u, boolean[] seen, String pad) {
        seen[u] = true;
        System.out.println(pad + "enter " + u);
        for (int v : adj.get(u))
            if (!seen[v]) dfs(v, seen, pad + "  ");
    }
    public static void main(String[] args) {
        GraphWalk g = new GraphWalk(6);
        g.addEdge(0, 1); g.addEdge(0, 2); g.addEdge(1, 3); g.addEdge(2, 3); g.addEdge(3, 4);   // 5 stands alone ||| đỉnh 5 đứng một mình
        for (int u = 0; u < 6; u++) System.out.println(u + " -> " + g.adj.get(u));
        System.out.println("matrix:");
        for (int u = 0; u < 6; u++) {
            StringBuilder row = new StringBuilder();
            for (int v = 0; v < 6; v++) row.append(g.adj.get(u).contains(v) ? "1 " : "0 ");
            System.out.println("  " + row);
        }
        System.out.println("BFS from 0:"); g.bfs(0);
        System.out.println("DFS from 0:"); g.dfs(0, new boolean[6], "  ");
    }
}
`,
  'dt/loilap': r`
import java.util.*;

public class NoVisited {
    static List<List<Integer>> adj = Arrays.asList(Arrays.asList(1), Arrays.asList(0));   // 0 - 1
    static void dfs(int u) {
        for (int v : adj.get(u)) dfs(v);         // 0 -> 1 -> 0 -> 1 -> ...
    }
    public static void main(String[] args) { dfs(0); }
}
`,
  'dt/loidanhdau': r`
import java.util.*;

public class MarkLate {
    static int pushed;
    static void bfs(int n, boolean early) {
        boolean[] seen = new boolean[n]; pushed = 1;
        Queue<Integer> q = new ArrayDeque<>(); q.add(0); if (early) seen[0] = true;
        while (!q.isEmpty()) {
            int u = q.remove();
            if (!early) { if (seen[u]) continue; seen[u] = true; }
            for (int v = 0; v < n; v++)                      // every vertex is joined to every other ||| đỉnh nào cũng nối với mọi đỉnh khác
                if (v != u && !seen[v]) { if (early) seen[v] = true; q.add(v); pushed++; }
        }
    }
    public static void main(String[] args) {
        bfs(100, true);  System.out.println("mark when added    : " + pushed + " items went through the queue");
        bfs(100, false); System.out.println("mark when taken out: " + pushed + " items went through the queue");
    }
}
`,
  'dt/thutu': r`
import java.util.*;

public class BuildOrder {
    static List<String> order(Map<String, List<String>> needs) {
        Map<String, Integer> left = new TreeMap<>();                 // how many things it still waits for ||| còn phải đợi bao nhiêu thứ
        Map<String, List<String>> usedBy = new HashMap<>();
        for (String m : needs.keySet()) {
            left.put(m, needs.get(m).size());
            for (String d : needs.get(m)) usedBy.computeIfAbsent(d, k -> new ArrayList<>()).add(m);
        }
        Queue<String> ready = new ArrayDeque<>();
        for (String m : left.keySet()) if (left.get(m) == 0) ready.add(m);
        List<String> out = new ArrayList<>();
        while (!ready.isEmpty()) {
            String m = ready.remove();
            out.add(m);
            for (String u : usedBy.getOrDefault(m, Collections.<String>emptyList()))
                if (left.merge(u, -1, Integer::sum) == 0) ready.add(u);
        }
        if (out.size() < needs.size()) throw new IllegalStateException("cycle: only " + out + " can be built");
        return out;
    }
    public static void main(String[] args) {
        Map<String, List<String>> needs = new LinkedHashMap<>();
        needs.put("web", Arrays.asList("service", "security"));
        needs.put("service", Arrays.asList("repository"));
        needs.put("security", Arrays.asList("service"));
        needs.put("repository", Collections.<String>emptyList());
        System.out.println(order(needs));
        needs.put("repository", Arrays.asList("web"));               // now they wait for each other ||| giờ chúng đợi lẫn nhau
        System.out.println(order(needs));
    }
}
`,
  'dt/bt': r`
import java.util.*;

public class GraphAnswers {
    static List<Integer> path(List<List<Integer>> adj, int s, int t) {
        int[] from = new int[adj.size()]; Arrays.fill(from, -1); from[s] = s;
        Queue<Integer> q = new ArrayDeque<>(); q.add(s);
        while (!q.isEmpty()) { int u = q.remove(); for (int v : adj.get(u)) if (from[v] == -1) { from[v] = u; q.add(v); } }
        LinkedList<Integer> p = new LinkedList<>();
        if (from[t] == -1) return p;                         // cannot be reached ||| không tới được
        for (int v = t; v != s; v = from[v]) p.addFirst(v);
        p.addFirst(s);
        return p;
    }
    static void mark(List<List<Integer>> adj, int u, boolean[] seen) { seen[u] = true; for (int v : adj.get(u)) if (!seen[v]) mark(adj, v, seen); }
    public static void main(String[] args) {
        List<List<Integer>> adj = Arrays.asList(Arrays.asList(1, 2), Arrays.asList(0, 3), Arrays.asList(0, 3), Arrays.asList(1, 2, 4), Arrays.asList(3), Collections.<Integer>emptyList());
        System.out.println("path 0 to 4: " + path(adj, 0, 4) + ", path 0 to 5: " + path(adj, 0, 5));
        boolean[] seen = new boolean[6]; int groups = 0;
        for (int u = 0; u < 6; u++) if (!seen[u]) { groups++; mark(adj, u, seen); }
        System.out.println("groups: " + groups);
    }
}
`,
  /* ───────── 6.1 ───────── */
  'cb/ba': r`
import java.util.*;

public class BasicSorts {
    static int compares, writes;                 // writes = how many times we store into the array ||| writes = số lần ghi vào mảng
    static boolean trace = true;

    static void bubble(int[] a) {
        for (int pass = 1; pass < a.length; pass++) {
            boolean swapped = false;
            for (int j = 0; j < a.length - pass; j++) {
                compares++;
                if (a[j] > a[j + 1]) { swap(a, j, j + 1); swapped = true; }
            }
            show("pass " + pass, a);
            if (!swapped) break;                 // nothing moved: already sorted ||| không đổi gì: đã sắp xong
        }
    }
    static void selection(int[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            int min = i;
            for (int j = i + 1; j < a.length; j++) { compares++; if (a[j] < a[min]) min = j; }
            if (min != i) swap(a, i, min);
            show("i=" + i, a);
        }
    }
    static void insertion(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int card = a[i];                     // take this card out ||| rút lá bài này ra
            int j = i - 1;
            while (j >= 0) {
                compares++;
                if (a[j] <= card) break;
                a[j + 1] = a[j]; writes++;       // move the bigger card right ||| dời lá lớn hơn sang phải
                j--;
            }
            a[j + 1] = card; writes++;           // put the card in the gap ||| đặt lá bài vào chỗ trống
            show("card " + card, a);
        }
    }
    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; writes += 2; }
    static void show(String what, int[] a) { if (trace) System.out.printf("  %-7s %s%n", what, Arrays.toString(a)); }

    static void run(String name, int[] input) {
        for (String s : new String[]{"bubble", "selection", "insertion"}) {
            int[] a = input.clone();
            compares = writes = 0;
            if (trace) System.out.println(s);
            if (s.equals("bubble")) bubble(a); else if (s.equals("selection")) selection(a); else insertion(a);
            if (!trace) System.out.printf("%-9s %-10s compares %7d   writes %7d%n", name, s, compares, writes);
        }
    }
    public static void main(String[] args) {
        run("small", new int[]{5, 2, 4, 1, 3});
        trace = false;
        int n = 1000;
        int[] sorted = new int[n], reversed = new int[n], random = new int[n];
        Random r = new Random(1);
        for (int i = 0; i < n; i++) { sorted[i] = i; reversed[i] = n - i; random[i] = r.nextInt(100000); }
        System.out.println("n = 1000");
        run("sorted", sorted); run("random", random); run("reversed", reversed);
    }
}
`,
  'cb/ondinh': r`
import java.util.*;

public class Stability {
    static class Student {
        String name; int mark;
        Student(String name, int mark) { this.name = name; this.mark = mark; }
        public String toString() { return name + mark; }
    }
    static void insertion(Student[] a) {
        for (int i = 1; i < a.length; i++) {
            Student s = a[i]; int j = i - 1;
            while (j >= 0 && a[j].mark > s.mark) { a[j + 1] = a[j]; j--; }   // ">" and not ">=" ||| dùng ">" chứ không dùng ">="
            a[j + 1] = s;
        }
    }
    static void selection(Student[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            int min = i;
            for (int j = i + 1; j < a.length; j++) if (a[j].mark < a[min].mark) min = j;
            Student t = a[i]; a[i] = a[min]; a[min] = t;
        }
    }
    public static void main(String[] args) {
        // already in name order: An, Binh, Chi ||| đang theo thứ tự tên: An, Binh, Chi
        Student[] x = {new Student("An", 8), new Student("Binh", 8), new Student("Chi", 5)}, y = x.clone();
        insertion(x); selection(y);
        System.out.println("insertion: " + Arrays.toString(x));
        System.out.println("selection: " + Arrays.toString(y));
    }
}
`,
  'cb/loibien': r`
public class BubbleBound {
    public static void main(String[] args) {
        int[] a = {5, 2, 4};
        for (int j = 0; j < a.length; j++)           // should be a.length - 1 ||| phải là a.length - 1
            if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; }
    }
}
`,
  'cb/loidoicho': r`
import java.util.*;

public class LostValue {
    public static void main(String[] args) {
        int[] a = {5, 2};
        a[0] = a[1];                                 // 5 is gone now ||| số 5 đã mất
        a[1] = a[0];
        System.out.println(Arrays.toString(a));
    }
}
`,
  'cb/comparator': r`
import java.util.*;

public class SortObjects {
    static class Order {
        int id; String customer; int total;
        Order(int id, String customer, int total) { this.id = id; this.customer = customer; this.total = total; }
        public String toString() { return "#" + id + " " + customer + " " + total; }
    }
    public static void main(String[] args) {
        List<Order> list = new ArrayList<>(Arrays.asList(
            new Order(3, "Binh", 200), new Order(1, "An", 500), new Order(2, "Chi", 500)));
        // biggest total first; same total: smaller id first ||| tổng lớn trước; tổng bằng nhau: id nhỏ trước
        list.sort(Comparator.comparingInt((Order o) -> o.total).reversed().thenComparingInt(o -> o.id));
        for (Order o : list) System.out.println(o);
    }
}
`,
  'cb/bt': r`
import java.util.*;

public class SortedInsert {
    public static void main(String[] args) {
        int[] a = {5, 2, 4, 1, 3};
        for (int pass = 1; pass <= 2; pass++)                // bubble, biggest first, two passes ||| bubble, lớn trước, hai lượt
            for (int j = 0; j < a.length - pass; j++)
                if (a[j] < a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; }
        System.out.println("after 2 passes: " + Arrays.toString(a));
        int[] b = {2, 1, 4, 3, 6, 5}; int shifts = 0;
        for (int i = 1; i < b.length; i++) { int c = b[i], j = i - 1; while (j >= 0 && b[j] > c) { b[j + 1] = b[j]; j--; shifts++; } b[j + 1] = c; }
        System.out.println("shifts: " + shifts);
    }
}
`,
  /* ───────── 6.2 ───────── */
  'hq/ba': r`
import java.util.*;

public class FastSorts {
    // ---------- merge sort ----------
    static void mergeSort(int[] a, int lo, int hi) {         // sorts a[lo..hi] ||| sắp đoạn a[lo..hi]
        if (lo >= hi) return;                                // 0 or 1 item ||| 0 hoặc 1 phần tử
        int mid = (lo + hi) / 2;
        mergeSort(a, lo, mid);
        mergeSort(a, mid + 1, hi);
        merge(a, lo, mid, hi);
        show("merge " + lo + ".." + hi, a);
    }
    static void merge(int[] a, int lo, int mid, int hi) {
        int[] t = new int[hi - lo + 1];
        int i = lo, j = mid + 1, k = 0;
        while (i <= mid && j <= hi) t[k++] = a[i] <= a[j] ? a[i++] : a[j++];   // take the smaller front ||| lấy số nhỏ hơn ở hai đầu
        while (i <= mid) t[k++] = a[i++];                    // what is left on the left side ||| phần còn thừa bên trái
        while (j <= hi)  t[k++] = a[j++];
        System.arraycopy(t, 0, a, lo, t.length);
    }
    // ---------- quick sort ----------
    static void quickSort(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        int p = partition(a, lo, hi);
        show("pivot " + a[p] + " at " + p, a);
        quickSort(a, lo, p - 1);
        quickSort(a, p + 1, hi);
    }
    static int partition(int[] a, int lo, int hi) {
        int pivot = a[hi], i = lo - 1;                       // a[lo..i] holds the items <= pivot ||| a[lo..i] chứa các số <= chốt
        for (int j = lo; j < hi; j++) if (a[j] <= pivot) swap(a, ++i, j);
        swap(a, i + 1, hi);
        return i + 1;
    }
    // ---------- heap sort ----------
    static void heapSort(int[] a) {
        for (int i = a.length / 2 - 1; i >= 0; i--) down(a, i, a.length);
        show("max-heap", a);
        for (int end = a.length - 1; end > 0; end--) {
            swap(a, 0, end);                                 // the biggest goes to its final place ||| số lớn nhất về đúng chỗ cuối
            down(a, 0, end);
            show("fixed " + a[end], a);
        }
    }
    static void down(int[] a, int i, int n) {
        while (2 * i + 1 < n) {
            int c = 2 * i + 1;
            if (c + 1 < n && a[c + 1] > a[c]) c++;
            if (a[i] >= a[c]) return;
            swap(a, i, c); i = c;
        }
    }
    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }
    static void show(String what, int[] a) { System.out.printf("  %-14s %s%n", what, Arrays.toString(a)); }

    public static void main(String[] args) {
        int[] a = {5, 2, 8, 1, 9, 3};
        System.out.println("input " + Arrays.toString(a));
        int[] m = a.clone(), q = a.clone(), h = a.clone();
        System.out.println("merge sort"); mergeSort(m, 0, m.length - 1);
        System.out.println("quick sort"); quickSort(q, 0, q.length - 1);
        System.out.println("heap sort");  heapSort(h);
    }
}
`,
  'hq/sosanh': r`
import java.util.*;

public class PivotCost {
    static long compares; static int depth, deepest;
    static void quick(int[] a, int lo, int hi, Random r) {
        if (lo >= hi) return;
        depth++; deepest = Math.max(deepest, depth);
        if (r != null) swap(a, lo + r.nextInt(hi - lo + 1), hi);     // random pivot ||| chốt ngẫu nhiên
        int pivot = a[hi], i = lo - 1;
        for (int j = lo; j < hi; j++) { compares++; if (a[j] <= pivot) swap(a, ++i, j); }
        swap(a, i + 1, hi);
        quick(a, lo, i, r); quick(a, i + 2, hi, r);
        depth--;
    }
    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }
    static void run(String name, int[] a, Random r) {
        compares = 0; depth = deepest = 0;
        quick(a, 0, a.length - 1, r);
        System.out.printf("%-34s compares %8d   deepest call %5d%n", name, compares, deepest);
    }
    public static void main(String[] args) {
        int n = 4000; Random r = new Random(7);
        int[] shuffled = new int[n], sorted = new int[n];
        for (int i = 0; i < n; i++) { sorted[i] = i; shuffled[i] = r.nextInt(1000000); }
        run("shuffled input, last item as pivot", shuffled, null);
        run("sorted input,   last item as pivot", sorted.clone(), null);
        run("sorted input,   random pivot", sorted.clone(), r);
    }
}
`,
  'hq/do': r`
import java.util.*;

public class SortTiming {
    static void insertion(int[] a) {
        for (int i = 1; i < a.length; i++) { int c = a[i], j = i - 1; while (j >= 0 && a[j] > c) { a[j + 1] = a[j]; j--; } a[j + 1] = c; }
    }
    static void merge(int[] a, int[] t, int lo, int hi) {
        if (lo >= hi) return;
        int mid = (lo + hi) / 2; merge(a, t, lo, mid); merge(a, t, mid + 1, hi);
        int i = lo, j = mid + 1, k = lo;
        while (i <= mid && j <= hi) t[k++] = a[i] <= a[j] ? a[i++] : a[j++];
        while (i <= mid) t[k++] = a[i++];
        while (j <= hi) t[k++] = a[j++];
        System.arraycopy(t, lo, a, lo, hi - lo + 1);
    }
    public static void main(String[] args) {
        Random r = new Random(1);
        int[] warm = r.ints(10000).toArray();
        for (int i = 0; i < 20; i++) { insertion(warm.clone()); merge(warm.clone(), new int[10000], 0, 9999); Arrays.sort(warm.clone()); }   // warm up ||| chạy nháp
        for (int n : new int[]{25000, 50000, 100000}) {
            int[] a = r.ints(n).toArray(), b = a.clone(), c = a.clone();
            long t0 = System.nanoTime(); insertion(a);
            long t1 = System.nanoTime(); merge(b, new int[n], 0, n - 1);
            long t2 = System.nanoTime(); Arrays.sort(c);
            long t3 = System.nanoTime();
            System.out.printf(Locale.US, "n=%6d  insertion %7.1f ms   my merge sort %5.1f ms   Arrays.sort %5.1f ms   same result: %b%n",
                n, (t1 - t0) / 1e6, (t2 - t1) / 1e6, (t3 - t2) / 1e6, Arrays.equals(a, b) && Arrays.equals(b, c));
        }
    }
}
`,
  'hq/loihopdong': r`
import java.util.*;

public class BadComparator {
    static void test(int seed) {
        List<Integer> a = new ArrayList<>();
        Random r = new Random(seed);
        for (int i = 0; i < 5000; i++) a.add(r.nextInt());
        a.sort((x, y) -> x - y);                 // overflow gives a wrong sign ||| tràn số làm sai dấu
        boolean ok = true;
        for (int i = 1; i < a.size(); i++) if (a.get(i - 1) > a.get(i)) ok = false;
        System.out.println("seed " + seed + ": no error, really sorted = " + ok);
    }
    public static void main(String[] args) { test(1); test(2); }
}
`,
  'hq/loitron': r`
import java.util.*;

public class MergeNoRest {
    static int[] merge(int[] a, int[] b) {
        int[] t = new int[a.length + b.length];
        int i = 0, j = 0, k = 0;
        while (i < a.length && j < b.length) t[k++] = a[i] <= b[j] ? a[i++] : b[j++];
        return t;                                // the rest of a or b was never copied ||| phần còn lại của a hoặc b chưa được chép
    }
    public static void main(String[] args) {
        System.out.println(Arrays.toString(merge(new int[]{1, 2, 8}, new int[]{3, 5, 9})));
    }
}
`,
  'hq/bt': r`
import java.util.*;

public class SortAnswers {
    static int part(int[] a, int lo, int hi) {
        int p = a[hi], i = lo - 1;
        for (int j = lo; j < hi; j++) if (a[j] <= p) { i++; int t = a[i]; a[i] = a[j]; a[j] = t; }
        int t = a[i + 1]; a[i + 1] = a[hi]; a[hi] = t;
        return i + 1;
    }
    static int kth(int[] a, int k) {                         // k-th smallest, k from 1 ||| số nhỏ thứ k, k tính từ 1
        int lo = 0, hi = a.length - 1;
        while (true) {
            int p = part(a, lo, hi);
            if (p == k - 1) return a[p];
            if (p < k - 1) lo = p + 1; else hi = p - 1;      // only one side matters ||| chỉ cần xét một phía
        }
    }
    public static void main(String[] args) {
        int[] a = {4, 9, 1, 7, 6};
        int p = part(a, 0, 4);
        System.out.println("partition: " + Arrays.toString(a) + " pivot index " + p);
        System.out.println("3rd smallest: " + kth(new int[]{5, 2, 8, 1, 9, 3}, 3));
    }
}
`,
  /* ───────── 7.1 ───────── */
  'bam/xay': r`
public class MyHashMap {
    static class Entry {
        final String key; int value; Entry next;
        Entry(String key, int value, Entry next) { this.key = key; this.value = value; this.next = next; }
    }
    private Entry[] table = new Entry[4];
    private int size = 0;

    private int indexOf(String key, int length) {
        return (key.hashCode() & 0x7fffffff) % length;       // & removes the minus sign ||| & để bỏ dấu âm
    }
    void put(String key, int value) {
        int i = indexOf(key, table.length);
        for (Entry e = table[i]; e != null; e = e.next)
            if (e.key.equals(key)) { e.value = value; return; }          // key exists: replace ||| khoá đã có: thay giá trị
        if (size + 1 > table.length * 0.75) { resize(); i = indexOf(key, table.length); }
        table[i] = new Entry(key, value, table[i]);          // put it at the front of the chain ||| đặt ở đầu dây
        size++;
    }
    Integer get(String key) {
        for (Entry e = table[indexOf(key, table.length)]; e != null; e = e.next)
            if (e.key.equals(key)) return e.value;
        return null;
    }
    private void resize() {
        Entry[] old = table;
        table = new Entry[old.length * 2];
        for (Entry e : old)
            while (e != null) {
                Entry next = e.next;
                int i = indexOf(e.key, table.length);        // the address changes with the length ||| địa chỉ đổi theo độ dài bảng
                e.next = table[i];
                table[i] = e;
                e = next;
            }
        System.out.println("  resize to " + table.length);
    }
    void show(String what) {
        System.out.println(what);
        for (int i = 0; i < table.length; i++) {
            if (table[i] == null) continue;
            StringBuilder sb = new StringBuilder("    [" + i + "]");
            for (Entry e = table[i]; e != null; e = e.next) sb.append(" ").append(e.key).append("=").append(e.value);
            System.out.println(sb);
        }
    }
    public static void main(String[] args) {
        for (String k : new String[]{"pen", "pot", "cup", "hat"})
            System.out.println(k + ": hashCode " + k.hashCode() + "  % 4 = " + k.hashCode() % 4 + "  % 8 = " + k.hashCode() % 8);
        MyHashMap m = new MyHashMap();
        m.put("pen", 5);  m.show("put pen=5");
        m.put("pot", 7);  m.show("put pot=7 (collision)");
        m.put("cup", 2);  m.show("put cup=2");
        m.put("pen", 9);  m.show("put pen=9 (same key)");
        m.put("hat", 4);  m.show("put hat=4");
        System.out.println("get pen = " + m.get("pen") + ", get car = " + m.get("car"));
    }
}
`,
  'bam/loikhoa': r`
import java.util.*;

public class KeyWithoutEquals {
    static class Seat {
        char row; int no;
        Seat(char row, int no) { this.row = row; this.no = no; }
    }
    static class GoodSeat extends Seat {
        GoodSeat(char row, int no) { super(row, no); }
        @Override public boolean equals(Object o) {
            return o instanceof GoodSeat && ((GoodSeat) o).row == row && ((GoodSeat) o).no == no;
        }
        @Override public int hashCode() { return Objects.hash(row, no); }
    }
    public static void main(String[] args) {
        Map<Seat, String> m = new HashMap<>();
        m.put(new Seat('A', 1), "An");
        System.out.println("no equals/hashCode  : " + m.get(new Seat('A', 1)));
        m.put(new GoodSeat('B', 2), "Binh");
        System.out.println("with equals/hashCode: " + m.get(new GoodSeat('B', 2)));
    }
}
`,
  'bam/loinull': r`
import java.util.*;

public class Unboxing {
    public static void main(String[] args) {
        Map<String, Integer> stock = new HashMap<>();
        stock.put("pen", 5);
        System.out.println(stock.getOrDefault("cup", 0));    // safe ||| an toàn
        int n = stock.get("cup");                            // null cannot become an int ||| null không thể thành int
        System.out.println(n);
    }
}
`,
  'bam/loidoikhoa': r`
import java.util.*;

public class ChangedKey {
    public static void main(String[] args) {
        Map<List<Integer>, String> m = new HashMap<>();
        List<Integer> key = new ArrayList<>(Arrays.asList(1, 2));
        m.put(key, "found");
        System.out.println(m.get(key));
        key.add(3);                                          // the hash code changes, the entry does not move ||| mã băm đổi, còn mục thì vẫn nằm chỗ cũ
        System.out.println(m.get(key) + ", size = " + m.size());
    }
}
`,
  'bam/ghep': r`
import java.util.*;

public class JoinById {
    static class Customer { int id; String name; Customer(int id, String name) { this.id = id; this.name = name; } }
    static class Order { int no, customerId; Order(int no, int customerId) { this.no = no; this.customerId = customerId; } }
    public static void main(String[] args) {
        int customers = 2000, orders = 5000;
        List<Customer> cs = new ArrayList<>(); List<Order> os = new ArrayList<>();
        for (int i = 1; i <= customers; i++) cs.add(new Customer(i, "customer " + i));
        for (int i = 1; i <= orders; i++) os.add(new Order(i, 1 + i * 7 % customers));

        long looks = 0;                                      // way 1: search the list for every order ||| cách 1: với mỗi đơn lại dò cả danh sách
        for (Order o : os) for (Customer c : cs) { looks++; if (c.id == o.customerId) break; }

        Map<Integer, Customer> byId = new HashMap<>();       // way 2: one map first ||| cách 2: dựng một map trước
        for (Customer c : cs) byId.put(c.id, c);
        long gets = 0; String last = "";
        for (Order o : os) { gets++; last = byId.get(o.customerId).name; }

        System.out.println("nested loops: " + looks + " looks");
        System.out.println("map         : " + cs.size() + " puts + " + gets + " gets");
        System.out.println("last order belongs to " + last);
    }
}
`,
  'bam/bt': r`
import java.util.*;

public class HashAnswers {
    public static void main(String[] args) {
        Map<String, Integer> count = new TreeMap<>();
        for (String w : "to be or not to be".split(" ")) count.merge(w, 1, Integer::sum);
        System.out.println(count);
        int[] a = {2, 7, 11, 15}; int target = 26;
        Map<Integer, Integer> where = new HashMap<>();
        for (int i = 0; i < a.length; i++) {
            Integer j = where.get(target - a[i]);            // did we already meet the partner? ||| đã gặp số còn lại chưa?
            if (j != null) System.out.println("indexes " + j + " and " + i);
            where.put(a[i], i);
        }
    }
}
`,
  /* ───────── 8.1 ───────── */
  'nen/rle': r`
public class Rle {
    static String encode(String s) {
        StringBuilder out = new StringBuilder();
        int i = 0;
        while (i < s.length()) {
            int j = i;
            while (j < s.length() && s.charAt(j) == s.charAt(i)) j++;    // run to the end of the group ||| chạy tới hết nhóm giống nhau
            out.append(j - i).append(s.charAt(i));
            System.out.println("  group " + s.substring(i, j) + "  -> output so far " + out);
            i = j;
        }
        return out.toString();
    }
    static String decode(String s) {
        StringBuilder out = new StringBuilder();
        int count = 0;
        for (char c : s.toCharArray()) {
            if (Character.isDigit(c)) count = count * 10 + (c - '0');    // 12 is two digits ||| 12 có hai chữ số
            else { for (int k = 0; k < count; k++) out.append(c); count = 0; }
        }
        return out.toString();
    }
    static void test(String s) {
        String e = encode(s);
        System.out.println(s + " (" + s.length() + ") -> " + e + " (" + e.length() + "), decoded back: " + decode(e).equals(s));
    }
    public static void main(String[] args) {
        test("WWWWWWWWWWWWBBWWW");
        test("CODE");
    }
}
`,
  'nen/huffman': r`
import java.util.*;

public class Huffman {
    static class Node implements Comparable<Node> {
        String chars; int freq; Node left, right;
        Node(String chars, int freq, Node left, Node right) { this.chars = chars; this.freq = freq; this.left = left; this.right = right; }
        public int compareTo(Node o) {                       // small count first; equal: by letters, so the result is always the same ||| số lần ít đứng trước; bằng nhau thì theo chữ, để kết quả luôn như nhau
            return freq != o.freq ? Integer.compare(freq, o.freq) : chars.compareTo(o.chars);
        }
        public String toString() { return chars + ":" + freq; }
    }
    static void codes(Node n, String path, Map<Character, String> out) {
        if (n.left == null) { out.put(n.chars.charAt(0), path.isEmpty() ? "0" : path); return; }   // a leaf ||| nút lá
        codes(n.left, path + "0", out);
        codes(n.right, path + "1", out);
    }
    static List<Node> sorted(PriorityQueue<Node> q) { List<Node> l = new ArrayList<>(q); Collections.sort(l); return l; }

    public static void main(String[] args) {
        String text = "BANANA MAN";
        Map<Character, Integer> freq = new TreeMap<>();
        for (char c : text.toCharArray()) freq.merge(c == ' ' ? '_' : c, 1, Integer::sum);
        System.out.println("counts " + freq);

        PriorityQueue<Node> q = new PriorityQueue<>();
        for (Map.Entry<Character, Integer> e : freq.entrySet()) q.add(new Node("" + e.getKey(), e.getValue(), null, null));
        System.out.println("heap   " + sorted(q));
        while (q.size() > 1) {
            Node a = q.poll(), b = q.poll();                 // the two smallest ||| hai nút nhỏ nhất
            q.add(new Node(a.chars + b.chars, a.freq + b.freq, a, b));
            System.out.println("join " + a + " + " + b + "  -> " + sorted(q));
        }
        Node root = q.poll();
        Map<Character, String> code = new TreeMap<>();
        codes(root, "", code);
        System.out.println("codes  " + code);

        StringBuilder bits = new StringBuilder();
        for (char c : text.toCharArray()) bits.append(code.get(c == ' ' ? '_' : c));
        System.out.println("bits   " + bits + "  (" + bits.length() + " bits, 8 bits per letter would be " + text.length() * 8 + ")");

        StringBuilder back = new StringBuilder(); Node n = root;
        for (char b : bits.toString().toCharArray()) {
            n = b == '0' ? n.left : n.right;
            if (n.left == null) { back.append(n.chars); n = root; }          // reached a letter: start again at the root ||| tới một chữ: quay lại gốc
        }
        System.out.println("back   " + back);
    }
}
`,
  'nen/lzw': r`
import java.util.*;

public class Lzw {
    public static void main(String[] args) {
        String text = "TATATATA";
        Map<String, Integer> dict = new LinkedHashMap<>();
        dict.put("A", 0); dict.put("T", 1);                  // both sides know this start ||| cả hai bên đều biết phần khởi đầu này
        List<Integer> out = new ArrayList<>();
        String w = "";
        for (char c : text.toCharArray()) {
            if (dict.containsKey(w + c)) { w = w + c; continue; }            // keep growing the piece ||| còn có trong từ điển thì kéo dài thêm
            out.add(dict.get(w));
            dict.put(w + c, dict.size());
            System.out.println("  send " + dict.get(w) + " (" + w + ")   learn " + (dict.size() - 1) + " = " + w + c);
            w = "" + c;
        }
        out.add(dict.get(w));
        System.out.println("  send " + dict.get(w) + " (" + w + ")");
        System.out.println(text.length() + " letters -> " + out.size() + " numbers " + out);
    }
}
`,
  'nen/loicong': r`
public class CharPlusInt {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder();
        int count = 3; char c = 'A';
        sb.append(count + c);                    // 3 + 65: adds two numbers ||| 3 + 65: cộng hai con số
        System.out.println("wrong: " + sb);
        sb.setLength(0);
        sb.append(count).append(c);
        System.out.println("right: " + sb);
    }
}
`,
  'nen/loichiso': r`
public class NextChar {
    public static void main(String[] args) {
        String s = "AAB";
        int groups = 1;
        for (int i = 0; i < s.length(); i++)
            if (s.charAt(i) != s.charAt(i + 1)) groups++;    // at the last i there is no i + 1 ||| ở i cuối cùng không có i + 1
        System.out.println(groups);
    }
}
`,
  'nen/gzip': r`
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.*;

public class GzipDemo {
    static int gzip(byte[] data) throws IOException {
        ByteArrayOutputStream box = new ByteArrayOutputStream();
        try (GZIPOutputStream gz = new GZIPOutputStream(box)) { gz.write(data); }
        return box.size();
    }
    static void show(String name, byte[] d) throws IOException { System.out.printf("%-22s %7d bytes -> %7d bytes%n", name, d.length, gzip(d)); }
    public static void main(String[] args) throws IOException {
        StringBuilder json = new StringBuilder("[");
        for (int i = 1; i <= 1000; i++) json.append("{\"id\":").append(i).append(",\"name\":\"item ").append(i).append("\",\"available\":true},");
        show("JSON, 1000 rows", json.append("{}]").toString().getBytes(StandardCharsets.UTF_8));
        byte[] noise = new byte[50000];
        new Random(1).nextBytes(noise);
        show("random bytes", noise);
        show("{\"ok\":true}", "{\"ok\":true}".getBytes(StandardCharsets.UTF_8));
    }
}
`,
  'nen/bt': r`
public class CompressAnswers {
    static String rle(String s) {
        StringBuilder o = new StringBuilder();
        for (int i = 0, j; i < s.length(); i = j) { for (j = i; j < s.length() && s.charAt(j) == s.charAt(i); j++) { } o.append(j - i).append(s.charAt(i)); }
        return o.toString();
    }
    static String safe(String s) { String e = rle(s); return e.length() < s.length() ? "1" + e : "0" + s; }
    public static void main(String[] args) {
        System.out.println(rle("AAAABBBCCD") + "  " + safe("AAAABBBCCD") + "  " + safe("CODE"));
    }
}
`,
};
