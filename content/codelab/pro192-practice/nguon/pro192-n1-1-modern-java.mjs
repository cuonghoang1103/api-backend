/** PRO192 · Nâng cao 1 · N1.1 Java hiện đại (Java 17): lớp generic Box<T>, hai tham số kiểu, lambda làm tham số, chuỗi filter → map → forEach, tự viết một pipeline nhỏ. Bám đúng bài N1.1 (Box<T> + stream filter/map/forEach). */
import { moDun, deJava, c, j, caHai } from './_chung.mjs';

const de1 = deJava({
  id: 'pro192-n1-hop-generic',
  tieuDe: { en: 'Box<T>: one parcel locker class for text, numbers and tickets', vi: 'Box<T>: một lớp ngăn tủ cho cả chữ, số và vé' },
  doKho: 'EASY', phut: 15, java: 17,
  khaiNiem: ['generic class', 'type parameter T', 'compile-time type safety', 'no cast when reading'],
  moTa: {
    en: `<p>The lesson wrote ${c('Box<T>')} with ${c('set')} and ${c('get')}. A dormitory now uses it for its parcel lockers: one locker holds a note (${c('String')}), one holds a locker code (${c('Integer')}) and one holds a ${c('Ticket')}. Finish the generic class ${c('Box<T>')}:</p>
<ul><li>${c('boolean set(T item)')}: stores the item only when the box is empty and returns ${c('true')}; a full box keeps its old item and returns ${c('false')};</li>
<li>${c('T get()')}: looks at the item without removing it, ${c('null')} when the box is empty;</li>
<li>${c('T take()')}: returns the item and leaves the box empty, ${c('null')} when it was already empty;</li>
<li>${c('boolean isEmpty()')}.</li></ul>
<p>The given ${c('Main')} never casts: ${c('int code = codes.take()')} compiles only because the compiler knows that T is ${c('Integer')}.</p>`,
    vi: `<p>Bài học đã viết ${c('Box<T>')} với ${c('set')} và ${c('get')}. Ký túc xá dùng nó cho tủ gửi đồ: một ngăn giữ lời nhắn (${c('String')}), một ngăn giữ mã tủ (${c('Integer')}), một ngăn giữ ${c('Ticket')}. Viết nốt lớp generic ${c('Box<T>')}:</p>
<ul><li>${c('boolean set(T item)')}: chỉ cất khi ngăn đang trống và trả ${c('true')}; ngăn đầy giữ nguyên món cũ và trả ${c('false')};</li>
<li>${c('T get()')}: xem món đồ mà không lấy ra, ngăn trống thì trả ${c('null')};</li>
<li>${c('T take()')}: trả món đồ và để ngăn trống, vốn đã trống thì trả ${c('null')};</li>
<li>${c('boolean isEmpty()')}.</li></ul>
<p>${c('Main')} cho sẵn không ép kiểu lần nào: ${c('int code = codes.take()')} biên dịch được chỉ vì trình biên dịch biết T là ${c('Integer')}.</p>`,
  },
  yeuCau: { en: ['Do not change Main.java.', 'One class for every type: no Object field, no cast in Box.java.'], vi: ['Không sửa Main.java.', 'Một lớp cho mọi kiểu: không có trường kiểu Object, không ép kiểu trong Box.java.'] },
  dauVao: { en: 'Commands: note <text>, code <number>, ticket <seat> <price>, look, open.', vi: 'Các lệnh: note <chữ>, code <số>, ticket <ghế> <giá>, look, open.' },
  dauRa: { en: 'One line per command.', vi: 'Mỗi lệnh một dòng.' },
  main: 'Main',
  quyTac: [{ id: 'R1', en: 'Box is really generic: no Object in Box.java', vi: 'Box thật sự generic: không có Object trong Box.java', re: String.raw`\bObject\b`, file: '^Box\\.java$' }],
  tep: {
    'Main.java': j`
import java.util.Scanner;

// GIVEN: do not change.
public class Main {
    record Ticket(String seat, int price) {
    }

    public static void main(String[] args) {
        Box<String> notes = new Box<>();
        Box<Integer> codes = new Box<>();
        Box<Ticket> tickets = new Box<>();
        Scanner sc = new Scanner(System.in);
        while (sc.hasNextLine()) {
            String line = sc.nextLine().trim();
            if (line.isEmpty()) {
                continue;
            }
            String[] p = line.split("\\s+", 2);
            switch (p[0]) {
                case "note" -> System.out.println("note stored: " + notes.set(p[1]));
                case "code" -> System.out.println("code stored: " + codes.set(Integer.parseInt(p[1])));
                case "ticket" -> {
                    String[] t = p[1].split("\\s+");
                    System.out.println("ticket stored: " + tickets.set(new Ticket(t[0], Integer.parseInt(t[1]))));
                }
                case "look" -> System.out.println("look: " + notes.get() + " | " + codes.get() + " | " + tickets.get());
                case "open" -> {
                    String note = notes.isEmpty() ? "(no note)" : notes.take().toUpperCase();
                    int next = codes.isEmpty() ? 0 : codes.take() + 1;
                    int price = tickets.isEmpty() ? 0 : tickets.take().price();
                    System.out.println("open: " + note + " | next code " + next + " | paid " + price);
                }
                default -> System.out.println("unknown command: " + p[0]);
            }
        }
        System.out.println("all empty: " + (notes.isEmpty() && codes.isEmpty() && tickets.isEmpty()));
    }
}
`,
    'Box.java': j`
public class Box<T> {
    private T item;

    public boolean set(T item) {
        //>> // TODO: a full box refuses the new item ⏎ this.item = item; ⏎ return true;
        if (this.item != null) {
            return false;
        }
        this.item = item;
        return true;
        //<<
    }

    public T get() {
        return item;
    }

    public T take() {
        //>> // TODO: return the item and empty the box ⏎ return null;
        T out = item;
        item = null;
        return out;
        //<<
    }

    public boolean isEmpty() {
        //>> return true; // TODO
        return item == null;
        //<<
    }
}
`,
  },
  ca: [
    { ten: { en: 'three kinds of item, then open', vi: 'ba loại đồ, rồi mở tủ' }, vao: 'note parcel at gate 2\ncode 41\nticket B7 90000\nlook\nopen\nlook\n' },
    { ten: { en: 'a full box refuses, an empty one opens safely', vi: 'ngăn đầy từ chối, ngăn trống mở vẫn an toàn' }, vao: 'open\nnote first\nnote second\nlook\nopen\nnote third\n' },
    { ten: { en: 'refill after open, unknown command', vi: 'cất lại sau khi mở, lệnh lạ' }, vao: 'code 0\ncode 9\nticket A1 0\nopen\ncode 9\nticket C3 120000\nticket D4 5\nshake\nopen\nopen\n', an: true },
  ],
  sai: [
    { ten: 'set ghi đè', thay: [['Box.java', 'return false;', 'this.item = item; return false;']] },
    { ten: 'take không làm trống', thay: [['Box.java', 'item = null;', '']] },
  ],
  goiY: [
    { en: 'Inside the class, T is used exactly like a type name: the field, the parameter of set and the return type of get and take.', vi: 'Trong lớp, T dùng y như một tên kiểu: trường, tham số của set, kiểu trả về của get và take.' },
    { en: 'take: copy the field into a local variable of type T, set the field to null, return the copy.', vi: 'take: chép trường ra một biến cục bộ kiểu T, gán trường bằng null, trả bản chép.' },
  ],
  loiHayGap: [
    { en: 'Using a field of type Object and casting in get(): it compiles, but a wrong type is discovered only at run time with ClassCastException.', vi: 'Dùng trường kiểu Object rồi ép kiểu trong get(): vẫn biên dịch, nhưng sai kiểu chỉ lộ ra lúc chạy bằng ClassCastException.' },
    { en: 'Writing Box without &lt;T&gt; in the caller (a raw type): the compiler stops checking and prints an "unchecked" note.', vi: 'Viết Box không có &lt;T&gt; ở nơi gọi (kiểu thô): trình biên dịch thôi kiểm tra và in ghi chú "unchecked".' },
  ],
  giaiThich: { en: '<p>One source file serves three types. For <code>Box&lt;Integer&gt;</code> the compiler knows that <code>take()</code> returns an <code>Integer</code>, so <code>codes.take() + 1</code> is allowed; <code>codes.set("abc")</code> would not compile. That check happens before the program runs, which is the whole point of generics.</p>', vi: '<p>Một tệp mã phục vụ ba kiểu. Với <code>Box&lt;Integer&gt;</code>, trình biên dịch biết <code>take()</code> trả về <code>Integer</code> nên cho phép <code>codes.take() + 1</code>; còn <code>codes.set("abc")</code> sẽ không biên dịch. Việc kiểm đó diễn ra trước khi chương trình chạy, và đó chính là lợi ích của generics.</p>' },
});

const de2 = deJava({
  id: 'pro192-n1-cap-doi',
  tieuDe: { en: 'Pair<A, B>: two type parameters for a lost-property desk', vi: 'Pair<A, B>: hai tham số kiểu cho quầy đồ thất lạc' },
  doKho: 'EASY', phut: 20, java: 17,
  khaiNiem: ['two type parameters', 'immutable generic class', 'swap changes the type', 'static generic method'],
  moTa: {
    en: `<p>${c('Box<T>')} has one type parameter; a class may have two. Write ${c('Pair<A, B>')}, which never changes after it is created:</p>
<ul><li>constructor ${c('Pair(A first, B second)')}, getters ${c('getFirst()')} and ${c('getSecond()')};</li>
<li>${c('Pair<B, A> swap()')}: a NEW pair with the two values exchanged. Swapping a ${c('Pair<String, Integer>')} gives a ${c('Pair<Integer, String>')};</li>
<li>${c('<C> Pair<A, C> withSecond(C other)')}: a NEW pair that keeps the first value and has another second value, of any type;</li>
<li>${c('toString()')}: ${c('(first, second)')}.</li></ul>
<p>The given ${c('Main')} pairs an object with its shelf number, swaps the pair to print a shelf label, then replaces the shelf number by the name of the owner.</p>`,
    vi: `<p>${c('Box<T>')} có một tham số kiểu; một lớp có thể có hai. Viết ${c('Pair<A, B>')}, tạo xong thì không đổi nữa:</p>
<ul><li>constructor ${c('Pair(A first, B second)')}, getter ${c('getFirst()')} và ${c('getSecond()')};</li>
<li>${c('Pair<B, A> swap()')}: một cặp MỚI với hai giá trị đổi chỗ. Đổi chỗ ${c('Pair<String, Integer>')} được ${c('Pair<Integer, String>')};</li>
<li>${c('<C> Pair<A, C> withSecond(C other)')}: một cặp MỚI giữ giá trị đầu và thay giá trị sau bằng một giá trị kiểu bất kỳ;</li>
<li>${c('toString()')}: ${c('(first, second)')}.</li></ul>
<p>${c('Main')} cho sẵn ghép món đồ với số kệ, đổi chỗ cặp để in nhãn kệ, rồi thay số kệ bằng tên chủ món đồ.</p>`,
  },
  yeuCau: { en: ['Do not change Main.java.', 'Both fields are private and final; swap and withSecond never modify the current pair.'], vi: ['Không sửa Main.java.', 'Hai trường là private và final; swap và withSecond không sửa cặp hiện tại.'] },
  dauVao: { en: 'One object per line: name;shelf;owner (the owner may be empty).', vi: 'Mỗi dòng một món: tên;kệ;chủ (chủ có thể trống).' },
  dauRa: { en: 'Four lines per object.', vi: 'Mỗi món bốn dòng.' },
  main: 'Main',
  quyTac: [{ id: 'R1', en: 'both fields of Pair are private final', vi: 'hai trường của Pair là private final', re: caHai(String.raw`(private\s+final|final\s+private)\s+A\b|\brecord\s+Pair\b`, String.raw`(private\s+final|final\s+private)\s+B\b|\brecord\s+Pair\b`), flags: 'g', file: '^Pair\\.java$', need: true }],
  tep: {
    'Main.java': j`
import java.util.Scanner;

// GIVEN: do not change.
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        while (sc.hasNextLine()) {
            String line = sc.nextLine().trim();
            if (line.isEmpty()) {
                continue;
            }
            String[] p = line.split(";", -1);
            Pair<String, Integer> place = new Pair<>(p[0].trim(), Integer.parseInt(p[1].trim()));
            Pair<Integer, String> label = place.swap();
            int shelf = label.getFirst();
            System.out.println("place  " + place);
            System.out.println("label  " + label + ", next shelf " + (shelf + 1));
            String owner = p[2].trim();
            Pair<String, Boolean> state = place.withSecond(!owner.isEmpty());
            System.out.println("owner known? " + state.getSecond() + " -> " + place.withSecond(owner.isEmpty() ? "?" : owner).swap());
            System.out.println("place is still " + place);
        }
    }
}
`,
    'Pair.java': j`
public class Pair<A, B> {
    private final A first;
    private final B second;

    public Pair(A first, B second) {
        this.first = first;
        this.second = second;
    }

    public A getFirst() {
        return first;
    }

    public B getSecond() {
        return second;
    }

    public Pair<B, A> swap() {
        //>> return new Pair<>(null, null); // TODO
        return new Pair<>(second, first);
        //<<
    }

    public <C> Pair<A, C> withSecond(C other) {
        //>> return new Pair<>(null, null); // TODO
        return new Pair<>(first, other);
        //<<
    }

    @Override
    public String toString() {
        //>> return "TODO";
        return "(" + first + ", " + second + ")";
        //<<
    }
}
`,
  },
  khoiDau: {
    'Pair.java': `
public class Pair<A, B> {
    // TODO: two private final fields, the constructor stores them

    public Pair(A first, B second) {
    }

    public A getFirst() {
        return null; // TODO
    }

    public B getSecond() {
        return null; // TODO
    }

    public Pair<B, A> swap() {
        return new Pair<>(null, null); // TODO
    }

    public <C> Pair<A, C> withSecond(C other) {
        return new Pair<>(null, null); // TODO
    }

    @Override
    public String toString() {
        return "TODO";
    }
}
`,
  },
  ca: [
    { ten: { en: 'a phone with an owner, an umbrella without one', vi: 'điện thoại có chủ, chiếc ô không rõ chủ' }, vao: 'phone;3;An\numbrella;12;\n' },
    { ten: { en: 'names with spaces, shelf 0', vi: 'tên có dấu cách, kệ số 0' }, vao: 'blue water bottle;0;Le Thi Hoa\nstudent card;7;Minh\n', an: true },
  ],
  sai: [
    { ten: 'swap giữ nguyên thứ tự (ép kiểu)', thay: [['Pair.java', 'return new Pair<>(second, first);', '@SuppressWarnings("unchecked") Pair<B, A> p = (Pair<B, A>) (Pair<?, ?>) this; return p;']] },
    { ten: 'trường không final', thay: [['Pair.java', 'private final B second', 'private B second']] },
    { ten: 'toString thiếu dấu cách', thay: [['Pair.java', '", "', '","']] },
  ],
  dung: [
    { ten: "khai báo đảo thứ tự, final private", thay: [["Pair.java", "    private final A first;\n    private final B second;", "    final private B second;\n    final private A first;"]] },
    { ten: "viết bằng record", thay: [["Pair.java", "public class Pair<A, B> {\n    private final A first;\n    private final B second;\n\n    public Pair(A first, B second) {\n        this.first = first;\n        this.second = second;\n    }\n", "public record Pair<A, B>(A first, B second) {\n"]] },
  ],
  goiY: [
    { en: 'The return type Pair<B, A> already tells you the order of the constructor arguments: a B first, then an A.', vi: 'Kiểu trả về Pair<B, A> đã cho biết thứ tự đối số constructor: giá trị kiểu B trước, rồi tới A.' },
    { en: 'withSecond has its own type parameter <C>, written before the return type. The compiler infers C from the argument: Boolean in one call, String in the other.', vi: 'withSecond có tham số kiểu riêng <C>, viết trước kiểu trả về. Trình biên dịch suy ra C từ đối số: Boolean ở lời gọi này, String ở lời gọi kia.' },
  ],
  loiHayGap: [
    { en: 'Swapping inside the same object: the fields have types A and B, so "first = second" does not compile. A new object of another type is the answer.', vi: 'Đổi chỗ ngay trong đối tượng: hai trường có kiểu A và B nên "first = second" không biên dịch. Phải tạo đối tượng mới thuộc kiểu khác.' },
    { en: 'Declaring withSecond without &lt;C&gt;: the compiler reports "cannot find symbol class C".', vi: 'Khai báo withSecond mà thiếu &lt;C&gt;: trình biên dịch báo "cannot find symbol class C".' },
  ],
  giaiThich: { en: '<p>The type of the result follows the values: <code>swap()</code> on <code>Pair&lt;String, Integer&gt;</code> returns <code>Pair&lt;Integer, String&gt;</code>, so <code>int shelf = label.getFirst()</code> needs no cast. Because every method builds a new pair, the original <code>place</code> prints the same text at the end.</p>', vi: '<p>Kiểu của kết quả đi theo giá trị: <code>swap()</code> trên <code>Pair&lt;String, Integer&gt;</code> trả <code>Pair&lt;Integer, String&gt;</code> nên <code>int shelf = label.getFirst()</code> không cần ép kiểu. Vì mọi phương thức đều tạo cặp mới, <code>place</code> ban đầu in ra y như cũ ở dòng cuối.</p>' },
});

const de3 = deJava({
  id: 'pro192-n1-ba-vong-lap',
  tieuDe: { en: 'Three loops become three pipelines: filter, map, forEach', vi: 'Ba vòng lặp thành ba pipeline: filter, map, forEach' },
  doKho: 'MEDIUM', phut: 20, java: 17,
  khaiNiem: ['stream()', 'filter', 'map', 'forEach', 'lambda', 'read the requirement, not the old code'],
  moTa: {
    en: `<p>A canteen report was written years ago with three ${c('for')} + ${c('if')} blocks. Rewrite the three methods of ${c('Report')} as the pipeline of the lesson, ${c('list.stream().filter(…).map(…).forEach(…)')}. Each method must print exactly this:</p>
<ul><li>${c('soldOut')}: the names of the dishes with 0 portions left, one per line, each after ${c('"- "')};</li>
<li>${c('cheap(max)')}: dishes that are still available AND cost at most ${c('max')}, printed as ${c('NAME 25000d')} with the name in upper case;</li>
<li>${c('reorder')}: dishes with 1 to 5 portions left, printed as ${c('order 20 x name')} (always top the stock up to 20, so 3 left means ${c('order 17 x …')}).</li></ul>
<p>The starter methods are empty; the old loop version is in the comment above each of them. One of the old loops has a bug: read the requirement, not only the loop.</p>`,
    vi: `<p>Báo cáo căng tin được viết từ nhiều năm trước bằng ba khối ${c('for')} + ${c('if')}. Viết lại ba phương thức của ${c('Report')} thành pipeline như trong bài, ${c('list.stream().filter(…).map(…).forEach(…)')}. Mỗi phương thức phải in đúng như sau:</p>
<ul><li>${c('soldOut')}: tên các món còn 0 suất, mỗi dòng một món, đứng sau ${c('"- "')};</li>
<li>${c('cheap(max)')}: các món còn suất VÀ giá không quá ${c('max')}, in dạng ${c('NAME 25000d')} với tên viết hoa;</li>
<li>${c('reorder')}: các món còn 1 đến 5 suất, in dạng ${c('order 20 x name')} (luôn nhập cho đủ 20, nên còn 3 suất thì in ${c('order 17 x …')}).</li></ul>
<p>Các phương thức khởi đầu đang rỗng; bản vòng lặp cũ nằm trong chú thích phía trên. Một vòng lặp cũ có lỗi: hãy đọc yêu cầu, đừng chỉ chép vòng lặp.</p>`,
  },
  yeuCau: { en: ['Do not change Main.java and Dish.java.', 'No for and no while in Report.java: each method is one pipeline.'], vi: ['Không sửa Main.java và Dish.java.', 'Không for, không while trong Report.java: mỗi phương thức là một pipeline.'] },
  dauVao: { en: 'First line: the maximum price. Then one dish per line: name;price;portions.', vi: 'Dòng đầu: giá tối đa. Sau đó mỗi dòng một món: tên;giá;số suất.' },
  dauRa: { en: 'Three titled sections.', vi: 'Ba phần có tiêu đề.' },
  main: 'Main',
  quyTac: [
    { id: 'R1', en: 'no loop in Report.java', vi: 'không có vòng lặp trong Report.java', re: String.raw`\b(for|while)\s*\(`, file: '^Report\\.java$' },
    { id: 'R2', en: 'three pipelines: stream() is used three times', vi: 'ba pipeline: stream() được dùng ba lần', re: String.raw`stream\s*\(\s*\)[\s\S]*stream\s*\(\s*\)[\s\S]*stream\s*\(\s*\)`, file: '^Report\\.java$', need: true },
  ],
  tep: {
    'Dish.java': j`
// GIVEN: do not change.
public record Dish(String name, int price, int left) {
}
`,
    'Main.java': j`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

// GIVEN: do not change.
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int max = Integer.parseInt(sc.nextLine().trim());
        List<Dish> menu = new ArrayList<>();
        while (sc.hasNextLine()) {
            String line = sc.nextLine().trim();
            if (!line.isEmpty()) {
                String[] p = line.split(";");
                menu.add(new Dish(p[0].trim(), Integer.parseInt(p[1].trim()), Integer.parseInt(p[2].trim())));
            }
        }
        System.out.println("SOLD OUT");
        Report.soldOut(menu);
        System.out.println("UP TO " + max);
        Report.cheap(menu, max);
        System.out.println("REORDER");
        Report.reorder(menu);
    }
}
`,
    'Report.java': j`
import java.util.List;

public class Report {
    // old: for (Dish d : menu) { if (d.left() == 0) { System.out.println("- " + d.name()); } }
    static void soldOut(List<Dish> menu) {
        //>> // TODO
        menu.stream()
                .filter(d -> d.left() == 0)
                .map(d -> d.name())
                .forEach(name -> System.out.println("- " + name));
        //<<
    }

    // old: for (Dish d : menu) { if (d.price() <= max) { System.out.println(d.name().toUpperCase() + " " + d.price() + "d"); } }
    static void cheap(List<Dish> menu, int max) {
        //>> // TODO
        menu.stream()
                .filter(d -> d.left() > 0)
                .filter(d -> d.price() <= max)
                .map(d -> d.name().toUpperCase() + " " + d.price() + "d")
                .forEach(System.out::println);
        //<<
    }

    // old: for (Dish d : menu) { if (d.left() >= 1 && d.left() <= 5) { System.out.println("order " + (20 - d.left()) + " x " + d.name()); } }
    static void reorder(List<Dish> menu) {
        //>> // TODO
        menu.stream()
                .filter(d -> d.left() >= 1 && d.left() <= 5)
                .map(d -> "order " + (20 - d.left()) + " x " + d.name())
                .forEach(System.out::println);
        //<<
    }
}
`,
  },
  ca: [
    { ten: { en: 'a lunch menu', vi: 'thực đơn bữa trưa' }, vao: '30000\nPho bo;45000;12\nCom tam;30000;3\nBanh mi;20000;0\nBun cha;40000;0\nXoi;15000;6\nTra da;3000;5\n' },
    { ten: { en: 'nothing sold out, nothing to reorder', vi: 'không món nào hết, không phải nhập thêm' }, vao: '10000\nPho bo;45000;20\nCom tam;30000;6\n' },
    { ten: { en: 'the boundaries 0, 1, 5, 6 and price = max, a sold-out cheap dish', vi: 'các biên 0, 1, 5, 6 và giá = tối đa, món rẻ đã hết' }, vao: '25000\nA;25000;1\nB;25001;5\nC;10000;0\nD;24999;6\nE;25000;0\n', an: true },
  ],
  sai: [
    { ten: 'chép vòng lặp cũ của cheap (quên món đã hết)', thay: [['Report.java', '.filter(d -> d.left() > 0)', '']] },
    { ten: 'biên < max', thay: [['Report.java', '.filter(d -> d.price() <= max)', '.filter(d -> d.price() < max)']] },
    { ten: 'biên 5', thay: [['Report.java', '.filter(d -> d.left() >= 1 && d.left() <= 5)', '.filter(d -> d.left() >= 1 && d.left() < 5)']] },
  ],
  goiY: [
    { en: 'filter keeps the elements for which the lambda returns true; it plays the role of the if. map turns each remaining element into something else; here a line of text.', vi: 'filter giữ các phần tử mà lambda trả true; nó đóng vai cái if. map biến từng phần tử còn lại thành thứ khác; ở đây là một dòng chữ.' },
    { en: 'Two filter calls in a row mean AND. In cheap, compare the requirement ("still available") with the old loop.', vi: 'Hai filter liền nhau nghĩa là VÀ. Ở cheap, so yêu cầu ("còn suất") với vòng lặp cũ.' },
  ],
  loiHayGap: [
    { en: 'Forgetting forEach at the end: without a final operation the pipeline never runs, and nothing is printed.', vi: 'Quên forEach ở cuối: không có thao tác kết thúc thì pipeline không chạy và không in gì.' },
    { en: 'Calling map(d -> d.name()) first and then trying to filter on d.price(): after map the elements are Strings, the price is gone.', vi: 'Gọi map(d -> d.name()) trước rồi mới lọc theo d.price(): sau map các phần tử là String, giá không còn nữa.' },
    { en: 'Copying the old cheap loop as it is: it also printed dishes that were sold out.', vi: 'Chép nguyên vòng lặp cheap cũ: nó in cả những món đã hết.' },
  ],
  giaiThich: { en: '<p>Each pipeline reads like the sentence of the requirement: keep the dishes with 0 left, take their names, print each one. The order of the steps matters: filter while the element is still a <code>Dish</code>, then map to text. <code>System.out::println</code> is the short form of <code>s -&gt; System.out.println(s)</code>.</p>', vi: '<p>Mỗi pipeline đọc lên giống câu yêu cầu: giữ các món còn 0 suất, lấy tên, in từng tên. Thứ tự các bước quan trọng: lọc khi phần tử còn là <code>Dish</code>, sau đó mới map thành chữ. <code>System.out::println</code> là cách viết gọn của <code>s -&gt; System.out.println(s)</code>.</p>' },
});

const de4 = deJava({
  id: 'pro192-n1-pipe-tu-viet',
  tieuDe: { en: 'Write your own small pipeline: Pipe<T> with filter, map and forEach', vi: 'Tự viết một pipeline nhỏ: Pipe<T> có filter, map và forEach' },
  doKho: 'HARD', phut: 35, java: 17,
  khaiNiem: ['generic class + generic method', 'Predicate<T>', 'Function<T, R>', 'Consumer<T>', 'chaining by returning a new object'],
  moTa: {
    en: `<p>This exercise joins the two halves of the lesson. Write ${c('Pipe<T>')}, a small copy of the Stream API over a list, so that a chain of lambdas works. The three interfaces come from ${c('java.util.function')} and have one method each: ${c('Predicate<T>')} has ${c('boolean test(T t)')}, ${c('Function<T, R>')} has ${c('R apply(T t)')}, ${c('Consumer<T>')} has ${c('void accept(T t)')}.</p>
<ul><li>${c('static <T> Pipe<T> of(List<T> items)')}: a pipe over a COPY of the list;</li>
<li>${c('Pipe<T> filter(Predicate<T> keep)')}: a new pipe with the elements that pass the test, in the same order;</li>
<li>${c('<R> Pipe<R> map(Function<T, R> change)')}: a new pipe with each element changed; the element type may change;</li>
<li>${c('void forEach(Consumer<T> action)')}, ${c('int count()')};</li>
<li>${c('T firstOr(T other)')}: the first element, or ${c('other')} when the pipe is empty.</li></ul>
<p>${c('filter')} and ${c('map')} never change the pipe they are called on: ${c('Main')} uses the same pipe several times and also changes the original list after creating the pipe.</p>`,
    vi: `<p>Bài này ghép hai nửa của bài học. Viết ${c('Pipe<T>')}, một bản thu nhỏ của Stream API chạy trên list, để một chuỗi lambda chạy được. Ba interface lấy từ ${c('java.util.function')}, mỗi cái có một phương thức: ${c('Predicate<T>')} có ${c('boolean test(T t)')}, ${c('Function<T, R>')} có ${c('R apply(T t)')}, ${c('Consumer<T>')} có ${c('void accept(T t)')}.</p>
<ul><li>${c('static <T> Pipe<T> of(List<T> items)')}: một pipe trên BẢN CHÉP của list;</li>
<li>${c('Pipe<T> filter(Predicate<T> keep)')}: pipe mới gồm các phần tử qua phép thử, giữ thứ tự;</li>
<li>${c('<R> Pipe<R> map(Function<T, R> change)')}: pipe mới với từng phần tử đã biến đổi; kiểu phần tử có thể đổi;</li>
<li>${c('void forEach(Consumer<T> action)')}, ${c('int count()')};</li>
<li>${c('T firstOr(T other)')}: phần tử đầu, hoặc ${c('other')} khi pipe rỗng.</li></ul>
<p>${c('filter')} và ${c('map')} không bao giờ sửa pipe gọi chúng: ${c('Main')} dùng lại một pipe nhiều lần và còn sửa list gốc sau khi tạo pipe.</p>`,
  },
  yeuCau: { en: ['Do not change Main.java.', 'Do not call stream() in Pipe.java: write the loops yourself, once, inside Pipe.'], vi: ['Không sửa Main.java.', 'Không gọi stream() trong Pipe.java: tự viết vòng lặp, một lần duy nhất, bên trong Pipe.'] },
  dauVao: { en: 'One student per line: name gpa.', vi: 'Mỗi dòng một sinh viên: tên gpa.' },
  dauRa: { en: 'Passing names, counts, name lengths, first excellent student.', vi: 'Tên người đạt, các số đếm, độ dài tên, sinh viên xuất sắc đầu tiên.' },
  main: 'Main',
  quyTac: [{ id: 'R1', en: 'no stream() inside Pipe.java', vi: 'không stream() trong Pipe.java', re: String.raw`stream\s*\(|\bStream\s*\.\s*(of|concat|generate|iterate|builder)\b`, flags: 'gi', file: '^Pipe\\.java$' }],
  tep: {
    'Main.java': j`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

// GIVEN: do not change.
public class Main {
    record Student(String name, double gpa) {
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        List<Student> list = new ArrayList<>();
        while (sc.hasNextLine()) {
            String line = sc.nextLine().trim();
            if (!line.isEmpty()) {
                String[] p = line.split("\\s+");
                list.add(new Student(p[0], Double.parseDouble(p[1])));
            }
        }
        Pipe<Student> all = Pipe.of(list);
        list.add(new Student("LATE", 4.0)); // the pipe must not see this student

        System.out.println("passed:");
        all.filter(s -> s.gpa() >= 2.0)
                .map(s -> s.name().toUpperCase())
                .forEach(name -> System.out.println("  " + name));

        Pipe<Integer> lengths = all.map(s -> s.name()).map(name -> name.length());
        int[] sum = {0};
        lengths.forEach(n -> sum[0] += n);
        System.out.println("letters in all names: " + sum[0]);

        System.out.println("failed: " + all.filter(s -> s.gpa() < 2.0).count() + " of " + all.count());
        Student none = new Student("nobody", 0);
        System.out.println("first excellent: " + all.filter(s -> s.gpa() >= 3.6).firstOr(none).name());
        System.out.println("first of all: " + all.firstOr(none).name());
    }
}
`,
    'Pipe.java': j`
import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Predicate;

public class Pipe<T> {
    private final List<T> items;

    private Pipe(List<T> items) {
        this.items = items;
    }

    public static <T> Pipe<T> of(List<T> items) {
        //>> return new Pipe<>(items); // TODO: a copy
        return new Pipe<>(new ArrayList<>(items));
        //<<
    }

    public Pipe<T> filter(Predicate<T> keep) {
        //>> return this; // TODO
        List<T> out = new ArrayList<>();
        for (T x : items) {
            if (keep.test(x)) {
                out.add(x);
            }
        }
        return new Pipe<>(out);
        //<<
    }

    public <R> Pipe<R> map(Function<T, R> change) {
        //>> return new Pipe<>(new ArrayList<>()); // TODO
        List<R> out = new ArrayList<>();
        for (T x : items) {
            out.add(change.apply(x));
        }
        return new Pipe<>(out);
        //<<
    }

    public void forEach(Consumer<T> action) {
        //>> // TODO
        for (T x : items) {
            action.accept(x);
        }
        //<<
    }

    public int count() {
        return items.size();
    }

    public T firstOr(T other) {
        //>> return other; // TODO
        return items.isEmpty() ? other : items.get(0);
        //<<
    }
}
`,
  },
  ca: [
    { ten: { en: 'five students', vi: 'năm sinh viên' }, vao: 'An 3.2\nBinh 1.8\nHoa 3.7\nMinh 2.0\nLan 3.9\n' },
    { ten: { en: 'an empty class', vi: 'lớp rỗng' }, vao: '\n' },
    { ten: { en: 'nobody passes, boundaries 1.99, 3.59', vi: 'không ai đạt, biên 1.99, 3.59' }, vao: 'Tuan 1.99\nVy 0\n', an: true },
    { ten: { en: 'boundaries 2.0 and 3.6', vi: 'biên 2.0 và 3.6' }, vao: 'Nam 3.59\nThu 3.6\nQuynh 2.0\n', an: true },
  ],
  sai: [
    { ten: 'dùng parallelStream', thay: [['Pipe.java', 'List<T> out = new ArrayList<>();\n        for (T x : items) {\n            if (keep.test(x)) {\n                out.add(x);\n            }\n        }\n        return new Pipe<>(out);', 'return new Pipe<>(new ArrayList<>(java.util.Arrays.asList((T[]) items.parallelStream().filter(keep).toArray())));']] },
    { ten: 'of không chép list', thay: [['Pipe.java', 'new Pipe<>(new ArrayList<>(items))', 'new Pipe<>(items)']] },
    { ten: 'filter sửa ngay pipe hiện tại', thay: [['Pipe.java', 'List<T> out = new ArrayList<>();\n        for (T x : items) {\n            if (keep.test(x)) {\n                out.add(x);\n            }\n        }\n        return new Pipe<>(out);', 'items.removeIf(x -> !keep.test(x));\n        return this;']] },
  ],
  goiY: [
    { en: 'filter and map have the same skeleton: a new empty list, one loop over items, return new Pipe<>(out). Only the line inside the loop differs.', vi: 'filter và map có cùng khung: một list rỗng mới, một vòng lặp qua items, return new Pipe<>(out). Chỉ khác dòng bên trong vòng lặp.' },
    { en: 'In map the new list is a List<R>, not a List<T>: map(name -> name.length()) turns a Pipe<String> into a Pipe<Integer>.', vi: 'Trong map, list mới là List<R>, không phải List<T>: map(name -> name.length()) biến Pipe<String> thành Pipe<Integer>.' },
  ],
  loiHayGap: [
    { en: 'Removing elements from the current list in filter: the next call on the same pipe sees fewer students, and the count "failed: 1 of 5" becomes wrong.', vi: 'Xoá phần tử ngay trong list hiện tại ở filter: lời gọi sau trên cùng pipe thấy ít sinh viên hơn, và dòng "failed: 1 of 5" bị sai.' },
    { en: 'Keeping a reference to the caller’s list in of(): the student added later slips into the pipe.', vi: 'Giữ tham chiếu tới list của nơi gọi trong of(): sinh viên thêm sau lọt vào pipe.' },
  ],
  giaiThich: { en: '<p>The loops are written once, inside <code>Pipe</code>; the callers only say what to keep and how to change it. Returning a new pipe makes chaining possible and leaves the old pipe intact. The real Stream API works on the same idea with two differences: it is lazy (nothing runs before the final operation) and a stream can be used only once.</p>', vi: '<p>Vòng lặp chỉ viết một lần, bên trong <code>Pipe</code>; nơi gọi chỉ nói giữ gì và biến đổi thế nào. Trả pipe mới giúp nối chuỗi được và pipe cũ vẫn nguyên. Stream API thật dựa trên cùng ý tưởng, khác hai điểm: nó lười (không chạy gì trước thao tác cuối) và mỗi stream chỉ dùng được một lần.</p>' },
});

export default moDun({
  slug: 'pro192-n1-1-modern-java',
  ten: '14.1 Modern Java in a nutshell: Box<T>, lambdas, pipelines',
  de: [de1, de2, de3, de4],
});
