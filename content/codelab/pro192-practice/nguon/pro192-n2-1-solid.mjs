/** PRO192 · Nâng cao 2 · N2.1 Thiết kế OO tốt & SOLID cơ bản (Java 17). S: tách lớp ôm ba việc · O: thêm loại xe không sửa bãi xe · L: lớp con làm nơi gọi bất ngờ (sổ có kỳ hạn) · I + D: dịch vụ đăng ký chỉ biết interface nhỏ. Không trùng CS.7 (registry, Stack/Vector, observer, template method). */
import { moDun, deJava, c, j } from './_chung.mjs';

const de1 = deJava({
  id: 'pro192-n2-mot-viec-mot-lop',
  tieuDe: { en: 'S: an Order class that does three jobs, split into three classes', vi: 'S: lớp Order ôm ba việc, tách thành ba lớp' },
  doKho: 'EASY', phut: 25, java: 17, khoiDauLoi: true,
  khaiNiem: ['Single Responsibility', 'one reason to change per class', 'data class without printing', 'the caller combines the parts'],
  moTa: {
    en: `<p>In the drinks stall app, ${c('Order')} keeps the lines of an order, computes the total, prints the receipt AND builds the CSV line for the accountant. Every change of the receipt layout touches the class that computes money. Split it:</p>
<ul><li>${c('Order')}: data and the total only: ${c('getCode()')}, ${c('getLines()')}, ${c('add(name, qty, price)')}, ${c('total()')};</li>
<li>${c('ReceiptPrinter')}: ${c('void print(Order order)')} prints the receipt;</li>
<li>${c('OrderCsv')}: ${c('String toLine(Order order)')} returns ${c('code;number of lines;total')} and prints nothing.</li></ul>
<p>The given ${c('Main')} already uses the three classes, so the starter does not compile: ${c('ReceiptPrinter')} and ${c('OrderCsv')} are missing. Move the code, do not rewrite it: the receipt must look exactly as before.</p>`,
    vi: `<p>Trong app quầy nước, ${c('Order')} vừa giữ các dòng món, vừa tính tổng, vừa in hoá đơn, VỪA dựng dòng CSV cho kế toán. Mỗi lần đổi mẫu hoá đơn lại phải sửa đúng cái lớp đang tính tiền. Hãy tách:</p>
<ul><li>${c('Order')}: chỉ dữ liệu và tổng tiền: ${c('getCode()')}, ${c('getLines()')}, ${c('add(name, qty, price)')}, ${c('total()')};</li>
<li>${c('ReceiptPrinter')}: ${c('void print(Order order)')} in hoá đơn;</li>
<li>${c('OrderCsv')}: ${c('String toLine(Order order)')} trả ${c('mã;số dòng;tổng')} và không in gì.</li></ul>
<p>${c('Main')} cho sẵn đã dùng ba lớp nên code khởi đầu không biên dịch: thiếu ${c('ReceiptPrinter')} và ${c('OrderCsv')}. Hãy dời code, đừng viết lại: hoá đơn phải y hệt như cũ.</p>`,
  },
  yeuCau: { en: ['Do not change Main.java and Line.java.', 'Order.java prints nothing and builds no CSV; only ReceiptPrinter (and Main) call System.out.'], vi: ['Không sửa Main.java và Line.java.', 'Order.java không in gì và không dựng CSV; chỉ ReceiptPrinter (và Main) gọi System.out.'] },
  dauVao: { en: '"order CODE" starts an order; every other line is name;quantity;price.', vi: '"order MÃ" bắt đầu một đơn; mỗi dòng còn lại là tên;số lượng;đơn giá.' },
  dauRa: { en: 'One receipt per order, then the CSV lines.', vi: 'Mỗi đơn một hoá đơn, rồi các dòng CSV.' },
  main: 'Main',
  quyTac: [
    { id: 'R1', en: 'Order.java and OrderCsv.java never print', vi: 'Order.java và OrderCsv.java không in', re: String.raw`System\s*\.\s*out`, file: '^(Order|OrderCsv)\\.java$' },
    { id: 'R2', en: 'Order.java knows nothing about receipts and CSV', vi: 'Order.java không biết gì về hoá đơn và CSV', re: String.raw`\b\w*(csv|receipt|print)\w*\s*\(`, flags: 'gi', file: '^Order\\.java$' },
    { id: 'R3', en: 'the total is computed in one place: the printer calls order.total()', vi: 'tổng chỉ tính một nơi: lớp in gọi order.total()', re: String.raw`\.\s*total\s*\(\s*\)`, file: '^ReceiptPrinter\\.java$', need: true },
    { id: 'R4', en: 'the CSV class calls order.total(), too', vi: 'lớp CSV cũng gọi order.total()', re: String.raw`\.\s*total\s*\(\s*\)`, file: '^OrderCsv\\.java$', need: true },
  ],
  tep: {
    'Line.java': j`
// GIVEN: do not change.
public record Line(String name, int qty, int price) {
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
        List<Order> orders = new ArrayList<>();
        while (sc.hasNextLine()) {
            String line = sc.nextLine().trim();
            if (line.isEmpty()) {
                continue;
            }
            if (line.startsWith("order ")) {
                orders.add(new Order(line.substring(6).trim()));
            } else {
                String[] p = line.split(";");
                orders.get(orders.size() - 1).add(p[0].trim(), Integer.parseInt(p[1].trim()), Integer.parseInt(p[2].trim()));
            }
        }
        ReceiptPrinter printer = new ReceiptPrinter();
        for (Order o : orders) {
            printer.print(o);
        }
        OrderCsv csv = new OrderCsv();
        System.out.println("code;lines;total");
        for (Order o : orders) {
            System.out.println(csv.toLine(o));
        }
    }
}
`,
    'Order.java': j`
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Order {
    private final String code;
    private final List<Line> lines = new ArrayList<>();

    public Order(String code) {
        this.code = code;
    }

    public String getCode() {
        return code;
    }

    public List<Line> getLines() {
        return Collections.unmodifiableList(lines);
    }

    public void add(String name, int qty, int price) {
        lines.add(new Line(name, qty, price));
    }

    public long total() {
        long sum = 0;
        for (Line l : lines) {
            sum += (long) l.qty() * l.price();
        }
        return sum;
    }
}
`,
    'ReceiptPrinter.java': j`
public class ReceiptPrinter {
    public void print(Order order) {
        System.out.println("*** " + order.getCode() + " ***");
        for (Line l : order.getLines()) {
            System.out.printf("%-14s %2d x %6d%n", l.name(), l.qty(), l.price());
        }
        System.out.println("TOTAL " + order.total());
        System.out.println();
    }
}
`,
    'OrderCsv.java': j`
public class OrderCsv {
    public String toLine(Order order) {
        return order.getCode() + ";" + order.getLines().size() + ";" + order.total();
    }
}
`,
  },
  khoiDau: {
    'Order.java': `
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

// One class, three jobs. TODO: move the receipt to ReceiptPrinter and the CSV line to OrderCsv.
public class Order {
    private final String code;
    private final List<Line> lines = new ArrayList<>();

    public Order(String code) {
        this.code = code;
    }

    public String getCode() {
        return code;
    }

    public List<Line> getLines() {
        return Collections.unmodifiableList(lines);
    }

    public void add(String name, int qty, int price) {
        lines.add(new Line(name, qty, price));
    }

    public long total() {
        long sum = 0;
        for (Line l : lines) {
            sum += (long) l.qty() * l.price();
        }
        return sum;
    }

    public void printReceipt() {
        System.out.println("*** " + code + " ***");
        for (Line l : lines) {
            System.out.printf("%-14s %2d x %6d%n", l.name(), l.qty(), l.price());
        }
        System.out.println("TOTAL " + total());
        System.out.println();
    }

    public String toCsvLine() {
        return code + ";" + lines.size() + ";" + total();
    }
}
`,
    'ReceiptPrinter.java': null,
    'OrderCsv.java': null,
  },
  ca: [
    { ten: { en: 'two orders', vi: 'hai đơn' }, vao: 'order A01\nIced coffee;2;25000\nLemon tea;1;18000\norder A02\nMilk tea;3;35000\n' },
    { ten: { en: 'an empty order and a total above 2 billion', vi: 'đơn rỗng và tổng trên 2 tỷ' }, vao: 'order E00\norder BIG\nCoffee machine;30;90000000\n', an: true },
  ],
  sai: [
    { ten: 'tổng tính bằng int', thay: [['Order.java', '(long) l.qty() * l.price()', 'l.qty() * l.price()']] },
    { ten: 'máy in tự tính lại tổng', thay: [['ReceiptPrinter.java', 'order.total()', 'order.getLines().stream().mapToLong(l -> (long) l.qty() * l.price()).sum()']] },
    { ten: 'Order vẫn in', thay: [['Order.java', 'public long total() {', 'public void printReceipt() { new ReceiptPrinter().print(this); }\n    public long total() {']] },
  ],
  goiY: [
    { en: 'Create ReceiptPrinter.java, move the body of printReceipt there and replace the private fields by getters: code becomes order.getCode(), lines becomes order.getLines().', vi: 'Tạo ReceiptPrinter.java, dời thân printReceipt sang đó và thay trường private bằng getter: code thành order.getCode(), lines thành order.getLines().' },
    { en: 'Ask one question per class: "who would ask me to change this file?" The cashier for the receipt, the accountant for the CSV, the owner for the price rule.', vi: 'Hỏi mỗi lớp một câu: "ai sẽ yêu cầu sửa tệp này?" Thu ngân với hoá đơn, kế toán với CSV, chủ quầy với cách tính tiền.' },
  ],
  loiHayGap: [
    { en: 'Leaving printReceipt() in Order and letting it call the new class: Order still depends on the receipt, the rule check finds it.', vi: 'Để lại printReceipt() trong Order và cho nó gọi lớp mới: Order vẫn dính tới hoá đơn, phần soát luật sẽ bắt.' },
    { en: 'Computing the total again inside the printer: two copies of one rule, and one day they give two different totals.', vi: 'Tính lại tổng trong lớp in: một luật có hai bản sao, và một ngày nào đó chúng cho hai số khác nhau.' },
  ],
  giaiThich: { en: '<p>After the split each class has one reason to change. A new receipt layout touches only <code>ReceiptPrinter</code>; a new column for the accountant touches only <code>OrderCsv</code>. <code>Order</code> can now be reused by a web page or a test, because nothing in it prints. The total stays in <code>Order</code>: the data and the rule about that data belong together.</p>', vi: '<p>Tách xong, mỗi lớp chỉ còn một lý do để sửa. Đổi mẫu hoá đơn chỉ đụng <code>ReceiptPrinter</code>; thêm cột cho kế toán chỉ đụng <code>OrderCsv</code>. <code>Order</code> giờ dùng lại được cho trang web hay bài test vì bên trong không in gì. Tổng tiền ở lại <code>Order</code>: dữ liệu và luật về dữ liệu đó nên ở cùng nhau.</p>' },
});

const de2 = deJava({
  id: 'pro192-n2-bai-xe-mo-rong',
  tieuDe: { en: 'O: a parking lot that accepts electric bikes without being edited', vi: 'O: bãi xe nhận xe đạp điện mà không phải sửa' },
  doKho: 'MEDIUM', phut: 25, java: 17,
  khaiNiem: ['Open/Closed', 'polymorphism replaces an if chain', 'abstract method', 'new behaviour = new subclass'],
  moTa: {
    en: `<p>${c('ParkingLot.fee')} used to be a chain: ${c('if (type.equals("BIKE")) … else if (type.equals("CAR")) …')}. Each new kind of vehicle meant editing a method that was already tested. Close it: ${c('Vehicle')} is abstract and every kind of vehicle knows its own fee.</p>
<ul><li>${c('Motorbike')}: 5000 for each started block of 4 hours (1 to 4 hours: 5000, 5 to 8 hours: 10000);</li>
<li>${c('Car')}: 20000 for the first 2 hours, then 10000 for each further hour;</li>
<li>${c('ElectricBike')} (the new one): like a motorbike plus 3000 for charging, whatever the time.</li></ul>
<p>Write the three ${c('fee(int hours)')} methods and the class ${c('ElectricBike')}, and finish ${c('ParkingLot.report')}, which must not know any concrete kind. Hours are always at least 1.</p>`,
    vi: `<p>${c('ParkingLot.fee')} trước kia là một chuỗi: ${c('if (type.equals("BIKE")) … else if (type.equals("CAR")) …')}. Mỗi loại xe mới là một lần sửa vào phương thức đã được kiểm thử. Hãy đóng nó lại: ${c('Vehicle')} là lớp trừu tượng và mỗi loại xe tự biết phí của mình.</p>
<ul><li>${c('Motorbike')}: 5000 cho mỗi khối 4 giờ đã bắt đầu (1 đến 4 giờ: 5000, 5 đến 8 giờ: 10000);</li>
<li>${c('Car')}: 20000 cho 2 giờ đầu, sau đó 10000 cho mỗi giờ tiếp theo;</li>
<li>${c('ElectricBike')} (loại mới): như xe máy cộng 3000 tiền sạc, gửi bao lâu cũng vậy.</li></ul>
<p>Viết ba phương thức ${c('fee(int hours)')} cùng lớp ${c('ElectricBike')}, và viết nốt ${c('ParkingLot.report')}, phương thức này không được biết tên loại xe nào. Số giờ luôn từ 1 trở lên.</p>`,
  },
  yeuCau: { en: ['Do not change Main.java and Vehicle.java.', 'ParkingLot.java has no if on the kind, no instanceof, no concrete class name.', 'ElectricBike reuses the motorbike rule, it does not copy the formula.'], vi: ['Không sửa Main.java và Vehicle.java.', 'ParkingLot.java không if theo loại, không instanceof, không nhắc tên lớp cụ thể.', 'ElectricBike dùng lại luật của xe máy, không chép công thức.'] },
  dauVao: { en: 'One vehicle per line: moto|car|ebike plate hours.', vi: 'Mỗi dòng một xe: moto|car|ebike biển_số số_giờ.' },
  dauRa: { en: 'One line per vehicle and the total.', vi: 'Mỗi xe một dòng và tổng tiền.' },
  main: 'Main',
  quyTac: [
    { id: 'R1', en: 'ParkingLot knows only Vehicle', vi: 'ParkingLot chỉ biết Vehicle', re: String.raw`instanceof|getClass|\b(Motorbike|Car|ElectricBike)\b`, file: '^ParkingLot\\.java$' },
    { id: 'R2', en: 'ElectricBike reuses the motorbike fee', vi: 'ElectricBike dùng lại phí xe máy', re: String.raw`\.\s*fee\s*\(`, file: '^ElectricBike\\.java$', need: true },
  ],
  tep: {
    'Vehicle.java': j`
// GIVEN: do not change.
public abstract class Vehicle {
    private final String plate;

    protected Vehicle(String plate) {
        this.plate = plate;
    }

    public String getPlate() {
        return plate;
    }

    public abstract int fee(int hours);
}
`,
    'Main.java': j`
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Scanner;

// GIVEN: do not change. The only place that knows every kind of vehicle.
public class Main {
    static Vehicle create(String kind, String plate) {
        return switch (kind) {
            case "moto" -> new Motorbike(plate);
            case "car" -> new Car(plate);
            case "ebike" -> new ElectricBike(plate);
            default -> throw new IllegalArgumentException("unknown kind: " + kind);
        };
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Map<Vehicle, Integer> parked = new LinkedHashMap<>();
        while (sc.hasNextLine()) {
            String line = sc.nextLine().trim();
            if (line.isEmpty()) {
                continue;
            }
            String[] p = line.split("\\s+");
            parked.put(create(p[0], p[1]), Integer.parseInt(p[2]));
        }
        // a kind of vehicle that the parking lot has never heard of
        parked.put(new Vehicle("BUS-01") {
            @Override
            public int fee(int hours) {
                return 100000;
            }
        }, 3);
        System.out.println("TOTAL " + ParkingLot.report(parked));
    }
}
`,
    'ParkingLot.java': j`
import java.util.Map;

public class ParkingLot {
    /** Prints "plate hours h fee" for each vehicle and returns the sum of the fees. */
    public static long report(Map<Vehicle, Integer> parked) {
        //>> // TODO: one loop, no question about the kind of vehicle ⏎ return 0;
        long total = 0;
        for (Map.Entry<Vehicle, Integer> e : parked.entrySet()) {
            Vehicle v = e.getKey();
            int hours = e.getValue();
            int fee = v.fee(hours);
            System.out.println(v.getPlate() + " " + hours + "h " + fee);
            total += fee;
        }
        return total;
        //<<
    }
}
`,
    'Motorbike.java': j`
public class Motorbike extends Vehicle {
    public Motorbike(String plate) {
        super(plate);
    }

    @Override
    public int fee(int hours) {
        //>> return 0; // TODO: 5000 for each started block of 4 hours
        int blocks = (hours + 3) / 4;
        return blocks * 5000;
        //<<
    }
}
`,
    'Car.java': j`
public class Car extends Vehicle {
    public Car(String plate) {
        super(plate);
    }

    @Override
    public int fee(int hours) {
        //>> return 0; // TODO: 20000 for the first 2 hours, then 10000 per hour
        return 20000 + Math.max(0, hours - 2) * 10000;
        //<<
    }
}
`,
    'ElectricBike.java': j`
//>> public class ElectricBike extends Motorbike { // TODO: motorbike fee + 3000 for charging
public class ElectricBike extends Motorbike {
    private static final int CHARGING = 3000;

    //<<
    public ElectricBike(String plate) {
        super(plate);
    }
    //>>

    @Override
    public int fee(int hours) {
        return super.fee(hours) + CHARGING;
    }
    //<<
}
`,
  },
  ca: [
    { ten: { en: 'one of each', vi: 'mỗi loại một xe' }, vao: 'moto 29X1-11111 3\ncar 30A-22222 5\nebike 29MD-333 9\n' },
    { ten: { en: 'block boundaries: 4, 5, 8 hours; 2 and 3 hours for a car', vi: 'biên của khối: 4, 5, 8 giờ; ô tô 2 và 3 giờ' }, vao: 'moto M4 4\nmoto M5 5\nmoto M8 8\ncar C1 1\ncar C2 2\ncar C3 3\n' },
    { ten: { en: 'shortest stay and a full day', vi: 'gửi ngắn nhất và gửi cả ngày' }, vao: 'ebike E1 1\nebike E4 4\nmoto M24 24\ncar C24 24\n', an: true },
  ],
  sai: [
    { ten: 'khối giờ làm tròn sai', thay: [['Motorbike.java', '(hours + 3) / 4', 'hours / 4 + 1']] },
    { ten: 'ô tô 1 giờ bị trừ tiền', thay: [['Car.java', 'Math.max(0, hours - 2)', '(hours - 2)']] },
    { ten: 'report hỏi loại xe', thay: [['ParkingLot.java', 'int fee = v.fee(hours);', 'int fee = v instanceof Car ? v.fee(hours) : v.fee(hours);']] },
  ],
  goiY: [
    { en: 'In report, call v.fee(hours) and let dynamic binding choose the method. Main also parks an anonymous vehicle, so any list of known kinds would fail.', vi: 'Trong report, gọi v.fee(hours) và để liên kết động chọn phương thức. Main còn gửi một xe thuộc lớp ẩn danh nên mọi danh sách loại xe viết sẵn đều hỏng.' },
    { en: 'A started block means rounding up. Try 4 and 5 hours by hand first.', vi: 'Khối đã bắt đầu nghĩa là làm tròn lên. Hãy tính tay trước với 4 và 5 giờ.' },
  ],
  loiHayGap: [
    { en: 'hours / 4 + 1 for the blocks: correct for 3 hours, wrong exactly at 4 and 8 hours.', vi: 'Tính khối bằng hours / 4 + 1: đúng với 3 giờ, sai đúng tại 4 và 8 giờ.' },
    { en: 'Moving the if chain into ParkingLot under another name (instanceof): the next vehicle still means editing ParkingLot.', vi: 'Dời chuỗi if vào ParkingLot dưới tên khác (instanceof): xe loại mới vẫn phải sửa ParkingLot.' },
  ],
  giaiThich: { en: '<p><code>ParkingLot</code> is closed: it was not edited for <code>ElectricBike</code>, nor for the bus of <code>Main</code>. It is open: one new subclass adds one new behaviour. Some place still has to choose the class from the text typed by the user (here <code>Main.create</code>); the principle asks for ONE such place, not zero.</p>', vi: '<p><code>ParkingLot</code> đã đóng: không phải sửa cho <code>ElectricBike</code>, cũng không cho chiếc xe buýt trong <code>Main</code>. Nó vẫn mở: thêm một lớp con là thêm một hành vi. Vẫn cần một nơi chọn lớp theo chữ người dùng gõ (ở đây là <code>Main.create</code>); nguyên tắc chỉ yêu cầu MỘT nơi như vậy, không phải không có nơi nào.</p>' },
});

const de3 = deJava({
  id: 'pro192-n2-so-co-ky-han',
  tieuDe: { en: 'L: a term deposit that surprises the code of its parent', vi: 'L: sổ tiết kiệm có kỳ hạn làm hỏng code viết cho lớp cha' },
  doKho: 'MEDIUM', phut: 30, java: 17,
  khaiNiem: ['Liskov Substitution', 'a subclass must keep the promises of its parent', 'small interface Withdrawable', 'design error, not a try/catch problem'],
  moTa: {
    en: `<p>A bank charges a monthly fee: the loop ${c('for (Account a : accounts) a.withdraw(2000)')} worked for years. Then a colleague wrote ${c('class TermDeposit extends Account')} whose ${c('withdraw')} throws ${c('UnsupportedOperationException')}, and the monthly job stops in the middle: some customers paid, others did not.</p>
<p>The promise "every account can be withdrawn from" is false for a term deposit, so the type must say so. Redesign:</p>
<ul><li>${c('Account')} (abstract): owner, balance, ${c('deposit')}; no ${c('withdraw')};</li>
<li>interface ${c('Withdrawable')}: ${c('boolean withdraw(long amount)')} returns ${c('false')} and changes nothing when the balance is too small;</li>
<li>${c('CurrentAccount extends Account implements Withdrawable')}; ${c('TermDeposit extends Account')} only;</li>
<li>${c('MonthlyFee.charge(List<Withdrawable> payers)')} returns how many accounts paid the fee of 2000.</li></ul>
<p>With this design, putting a term deposit into the list of payers does not even compile.</p>`,
    vi: `<p>Ngân hàng thu phí hằng tháng: vòng lặp ${c('for (Account a : accounts) a.withdraw(2000)')} chạy tốt nhiều năm. Rồi một đồng nghiệp viết ${c('class TermDeposit extends Account')} có ${c('withdraw')} ném ${c('UnsupportedOperationException')}, và việc thu phí dừng giữa chừng: khách đã trả, khách chưa.</p>
<p>Lời hứa "tài khoản nào cũng rút được" là sai với sổ có kỳ hạn, nên kiểu dữ liệu phải nói ra điều đó. Thiết kế lại:</p>
<ul><li>${c('Account')} (trừu tượng): chủ, số dư, ${c('deposit')}; không có ${c('withdraw')};</li>
<li>interface ${c('Withdrawable')}: ${c('boolean withdraw(long amount)')} trả ${c('false')} và không đổi gì khi số dư không đủ;</li>
<li>${c('CurrentAccount extends Account implements Withdrawable')}; ${c('TermDeposit extends Account')} thôi;</li>
<li>${c('MonthlyFee.charge(List<Withdrawable> payers)')} trả số tài khoản đã nộp phí 2000.</li></ul>
<p>Với thiết kế này, bỏ sổ có kỳ hạn vào danh sách nộp phí thì không biên dịch được luôn.</p>`,
  },
  yeuCau: { en: ['Do not change Main.java.', 'No UnsupportedOperationException anywhere, and no empty withdraw that pretends to work.', 'The balance field stays private in Account; subclasses change it through a protected method.'], vi: ['Không sửa Main.java.', 'Không còn UnsupportedOperationException ở đâu cả, cũng không có withdraw rỗng giả vờ chạy.', 'Trường balance vẫn private trong Account; lớp con đổi nó qua một phương thức protected.'] },
  dauVao: { en: 'One account per line: current|term owner balance.', vi: 'Mỗi dòng một tài khoản: current|term chủ số_dư.' },
  dauRa: { en: 'Structure of the classes, then the result of the monthly fee.', vi: 'Cấu trúc các lớp, rồi kết quả thu phí tháng.' },
  main: 'KiemTra', kiem: true,
  quyTac: [{ id: 'R1', en: 'no UnsupportedOperationException in the design', vi: 'không có UnsupportedOperationException trong thiết kế', re: String.raw`UnsupportedOperationException` }],
  harness: {
    'KiemTra.java': j`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

/** Grader: do not edit. Looks at the design, then runs Main. */
public class KiemTra {
    public static void main(String[] args) {
        System.out.println(Kiem.kieu("Account"));
        System.out.println(Kiem.kieu("CurrentAccount"));
        System.out.println(Kiem.kieu("TermDeposit"));
        System.out.println(Kiem.tatCaPrivate("Account"));
        System.out.println(Kiem.phuongThuc("Account", "withdraw", 1));
        System.out.println(Kiem.phuongThuc("TermDeposit", "withdraw", 1));
        Main.main(args);
    }
}
`,
  },
  tep: {
    'Main.java': j`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

// GIVEN: do not change.
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        List<Account> all = new ArrayList<>();
        List<Withdrawable> payers = new ArrayList<>();
        while (sc.hasNextLine()) {
            String line = sc.nextLine().trim();
            if (line.isEmpty()) {
                continue;
            }
            String[] p = line.split("\\s+");
            Account a = p[0].equals("term")
                    ? new TermDeposit(p[1], Long.parseLong(p[2]))
                    : new CurrentAccount(p[1], Long.parseLong(p[2]));
            all.add(a);
            if (a instanceof Withdrawable) {
                payers.add((Withdrawable) a);
            }
        }
        System.out.println("paid: " + MonthlyFee.charge(payers) + " of " + payers.size());
        for (Account a : all) {
            a.deposit(500);
            System.out.println(a.getOwner() + " " + a.getBalance());
        }
    }
}
`,
    'Withdrawable.java': j`
public interface Withdrawable {
    /** Takes the money out and returns true; returns false and changes nothing when the balance is too small. */
    boolean withdraw(long amount);
}
`,
    'Account.java': j`
public abstract class Account {
    private final String owner;
    private long balance;

    protected Account(String owner, long balance) {
        this.owner = owner;
        this.balance = balance;
    }

    public String getOwner() {
        return owner;
    }

    public long getBalance() {
        return balance;
    }

    public void deposit(long amount) {
        balance += amount;
    }

    protected void decrease(long amount) {
        balance -= amount;
    }
}
`,
    'CurrentAccount.java': j`
public class CurrentAccount extends Account implements Withdrawable {
    public CurrentAccount(String owner, long balance) {
        super(owner, balance);
    }

    @Override
    public boolean withdraw(long amount) {
        if (amount > getBalance()) {
            return false;
        }
        decrease(amount);
        return true;
    }
}
`,
    'TermDeposit.java': j`
public class TermDeposit extends Account {
    public TermDeposit(String owner, long balance) {
        super(owner, balance);
    }
}
`,
    'MonthlyFee.java': j`
import java.util.List;

public class MonthlyFee {
    private static final long FEE = 2000;

    public static int charge(List<Withdrawable> payers) {
        int paid = 0;
        for (Withdrawable w : payers) {
            if (w.withdraw(FEE)) {
                paid++;
            }
        }
        return paid;
    }
}
`,
  },
  khoiDau: {
    'Account.java': `
// TODO: "every account can be withdrawn from" is a false promise. Make Account abstract and move withdraw out.
public class Account implements Withdrawable {
    private final String owner;
    protected long balance;

    public Account(String owner, long balance) {
        this.owner = owner;
        this.balance = balance;
    }

    public String getOwner() {
        return owner;
    }

    public long getBalance() {
        return balance;
    }

    public void deposit(long amount) {
        balance += amount;
    }

    @Override
    public boolean withdraw(long amount) {
        balance -= amount;
        return true;
    }
}
`,
    'CurrentAccount.java': `
public class CurrentAccount extends Account {
    public CurrentAccount(String owner, long balance) {
        super(owner, balance);
    }
}
`,
    'TermDeposit.java': `
public class TermDeposit extends Account {
    public TermDeposit(String owner, long balance) {
        super(owner, balance);
    }

    @Override
    public boolean withdraw(long amount) {
        throw new UnsupportedOperationException("term deposit"); // TODO: the surprise
    }
}
`,
  },
  ca: [
    { ten: { en: 'a term deposit in the middle of the list', vi: 'sổ có kỳ hạn nằm giữa danh sách' }, vao: 'current An 50000\nterm Binh 1000000\ncurrent Hoa 1500\ncurrent Minh 2000\n' },
    { ten: { en: 'only term deposits', vi: 'chỉ có sổ có kỳ hạn' }, vao: 'term Lan 100\nterm Nam 0\n', an: true },
    { ten: { en: 'boundaries 1999, 2000, 2001', vi: 'biên 1999, 2000, 2001' }, vao: 'current A 1999\ncurrent B 2000\ncurrent C 2001\nterm D 5000\n', an: true },
  ],
  sai: [
    { ten: 'không kiểm số dư', thay: [['CurrentAccount.java', 'if (amount > getBalance()) {\n            return false;\n        }', '']] },
    { ten: 'withdraw giả vờ ở TermDeposit', thay: [['TermDeposit.java', 'extends Account {', 'extends Account implements Withdrawable {\n    public boolean withdraw(long amount) { return false; }']] },
  ],
  goiY: [
    { en: 'Ask: which promise does every account keep? Owner, balance, deposit. Only that belongs in Account.', vi: 'Hỏi: lời hứa nào tài khoản nào cũng giữ được? Chủ, số dư, nạp tiền. Chỉ những thứ đó thuộc về Account.' },
    { en: 'withdraw moves down to CurrentAccount, together with the balance check. A protected method decrease(long) in Account lets the subclass change the private balance.', vi: 'withdraw dời xuống CurrentAccount, kèm phép kiểm số dư. Một phương thức protected decrease(long) trong Account cho lớp con đổi balance đang private.' },
  ],
  loiHayGap: [
    { en: 'Catching UnsupportedOperationException in the loop: the program survives, but the false promise is still there and the next loop will crash again.', vi: 'Bắt UnsupportedOperationException trong vòng lặp: chương trình sống sót nhưng lời hứa sai còn nguyên, vòng lặp khác lại sập tiếp.' },
    { en: 'Letting TermDeposit.withdraw return false: a caller cannot tell "not enough money" from "this account never allows it".', vi: 'Cho TermDeposit.withdraw trả false: nơi gọi không phân biệt được "không đủ tiền" với "loại này không bao giờ cho rút".' },
  ],
  giaiThich: { en: '<p>Liskov substitution: code written for the parent must keep working with any subclass. A subclass that throws for an inherited method breaks that. The cure is in the types: the ability to withdraw is a separate, small interface (this is also the I of SOLID), and only the classes that keep the promise implement it.</p>', vi: '<p>Thay thế Liskov: code viết cho lớp cha phải chạy đúng với mọi lớp con. Lớp con ném ngoại lệ ở phương thức thừa kế là phá điều đó. Cách chữa nằm ở kiểu dữ liệu: khả năng rút tiền là một interface nhỏ riêng (đây cũng là chữ I của SOLID), chỉ lớp nào giữ được lời hứa mới hiện thực nó.</p>' },
});

const de4 = deJava({
  id: 'pro192-n2-dich-vu-dang-ky',
  tieuDe: { en: 'I and D: a course registration service that knows only small interfaces', vi: 'I và D: dịch vụ đăng ký môn chỉ biết những interface nhỏ' },
  doKho: 'HARD', phut: 40, java: 17,
  khaiNiem: ['Dependency Inversion', 'Interface Segregation', 'constructor injection', 'same service, another channel'],
  moTa: {
    en: `<p>${c('RegistrationService')} created its own ${c('EmailSender')} inside ${c('register')}, so it could not run without a mail server, and the phone version had to copy the class. In the new design the service receives what it needs through its constructor, as interfaces:</p>
<ul><li>${c('SeatStore')}: ${c('int free(String course)')} (0 for an unknown course) and ${c('void take(String course)')};</li>
<li>${c('Notifier')}: ${c('void send(String to, String text)')}.</li></ul>
<p>Write three classes. ${c('MemorySeatStore')} keeps the free seats in a map and has ${c('open(course, seats)')}; a course opened twice gets the new seats <b>added</b>. ${c('RegistrationService.register(student, course)')}: a student registers a course at most once; it checks <b>already registered</b> first, then the seats; on success it takes one seat and sends one message. ${c('SmsNotifier')} prints the same message cut to 40 characters. The exact texts are in the starter.</p>
<p>The given ${c('Main')} builds the service twice, with e-mail and with SMS, without changing one line of the service.</p>`,
    vi: `<p>${c('RegistrationService')} từng tự tạo ${c('EmailSender')} bên trong ${c('register')}, nên không chạy được khi thiếu máy chủ mail, và bản cho điện thoại phải chép lại cả lớp. Ở thiết kế mới, dịch vụ nhận những gì nó cần qua constructor, dưới dạng interface:</p>
<ul><li>${c('SeatStore')}: ${c('int free(String course)')} (môn lạ thì 0) và ${c('void take(String course)')};</li>
<li>${c('Notifier')}: ${c('void send(String to, String text)')}.</li></ul>
<p>Viết ba lớp. ${c('MemorySeatStore')} giữ số chỗ trống trong một map và có ${c('open(course, seats)')}; mở hai lần thì số chỗ được <b>cộng thêm</b>. ${c('RegistrationService.register(student, course)')}: mỗi sinh viên đăng ký một môn tối đa một lần; kiểm <b>đã đăng ký chưa</b> trước, rồi mới kiểm chỗ; thành công thì lấy một chỗ và gửi một tin. ${c('SmsNotifier')} in cùng nội dung nhưng cắt còn 40 ký tự. Câu chữ chính xác nằm trong code khởi đầu.</p>
<p>${c('Main')} cho sẵn dựng dịch vụ hai lần, với email và với SMS, không sửa một dòng nào của dịch vụ.</p>`,
  },
  yeuCau: { en: ['Do not change Main.java, SeatStore.java, Notifier.java and EmailNotifier.java.', 'RegistrationService.java names no concrete store or notifier and prints nothing.'], vi: ['Không sửa Main.java, SeatStore.java, Notifier.java và EmailNotifier.java.', 'RegistrationService.java không nhắc tên lớp kho hay lớp gửi tin cụ thể nào và không in gì.'] },
  dauVao: { en: 'open COURSE seats | reg student COURSE.', vi: 'open MÔN số_chỗ | reg sinh_viên MÔN.' },
  dauRa: { en: 'The same commands run twice: section EMAIL, section SMS.', vi: 'Cùng các lệnh chạy hai lần: phần EMAIL, phần SMS.' },
  main: 'Main',
  quyTac: [
    { id: 'R1', en: 'the service depends on interfaces only and never prints', vi: 'dịch vụ chỉ phụ thuộc interface và không in', re: String.raw`EmailNotifier|SmsNotifier|MemorySeatStore|System\s*\.\s*out`, file: '^RegistrationService\\.java$' },
    { id: 'R2', en: 'the two parts come in through the constructor', vi: 'hai phần được đưa vào qua constructor', re: String.raw`RegistrationService\s*\(\s*(?:final\s+)?SeatStore\s+\w+\s*,\s*(?:final\s+)?Notifier\s+\w+\s*\)`, file: '^RegistrationService\\.java$', need: true },
  ],
  tep: {
    'SeatStore.java': j`
// GIVEN: do not change.
public interface SeatStore {
    int free(String course);

    void take(String course);
}
`,
    'Notifier.java': j`
// GIVEN: do not change.
public interface Notifier {
    void send(String to, String text);
}
`,
    'EmailNotifier.java': j`
// GIVEN: do not change.
public class EmailNotifier implements Notifier {
    @Override
    public void send(String to, String text) {
        System.out.println("  mail to " + to.toLowerCase() + "@uni.example: " + text);
    }
}
`,
    'Main.java': j`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

// GIVEN: do not change.
public class Main {
    static void run(String title, List<String> commands, Notifier notifier) {
        System.out.println("== " + title);
        MemorySeatStore seats = new MemorySeatStore();
        RegistrationService service = new RegistrationService(seats, notifier);
        for (String line : commands) {
            String[] p = line.split("\\s+");
            if (p[0].equals("open")) {
                seats.open(p[1], Integer.parseInt(p[2]));
            } else {
                System.out.println(p[1] + " " + p[2] + ": " + service.register(p[1], p[2]) + " (free " + seats.free(p[2]) + ")");
            }
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        List<String> commands = new ArrayList<>();
        while (sc.hasNextLine()) {
            String line = sc.nextLine().trim();
            if (!line.isEmpty()) {
                commands.add(line);
            }
        }
        run("EMAIL", commands, new EmailNotifier());
        run("SMS", commands, new SmsNotifier());
    }
}
`,
    'MemorySeatStore.java': j`
import java.util.HashMap;
import java.util.Map;

public class MemorySeatStore implements SeatStore {
    private final Map<String, Integer> seats = new HashMap<>();

    public void open(String course, int count) {
        //>> // TODO: a course opened twice gets the extra seats added
        seats.put(course, free(course) + count);
        //<<
    }

    @Override
    public int free(String course) {
        //>> return 0; // TODO
        return seats.getOrDefault(course, 0);
        //<<
    }

    @Override
    public void take(String course) {
        //>> // TODO
        seats.put(course, free(course) - 1);
        //<<
    }
}
`,
    'SmsNotifier.java': j`
public class SmsNotifier implements Notifier {
    private static final int MAX = 40;

    @Override
    public void send(String to, String text) {
        //>> // TODO: "  sms to <to>: <the first 40 characters of text>"
        String cut = text.length() <= MAX ? text : text.substring(0, MAX);
        System.out.println("  sms to " + to + ": " + cut);
        //<<
    }
}
`,
    'RegistrationService.java': j`
import java.util.HashSet;
import java.util.Set;

public class RegistrationService {
    //>> // TODO: two private final fields of interface types, filled by the constructor
    private final SeatStore seats;
    private final Notifier notifier;
    private final Set<String> done = new HashSet<>();
    //<<

    public RegistrationService(SeatStore seats, Notifier notifier) {
        //>>
        this.seats = seats;
        this.notifier = notifier;
        //<<
    }

    /** Returns "ALREADY", "FULL" or "OK". On OK sends: "Hello <student>, you are registered for <course>. See you in class!" */
    public String register(String student, String course) {
        //>> return "TODO";
        String key = student + "/" + course;
        if (done.contains(key)) {
            return "ALREADY";
        }
        if (seats.free(course) <= 0) {
            return "FULL";
        }
        seats.take(course);
        done.add(key);
        notifier.send(student, "Hello " + student + ", you are registered for " + course + ". See you in class!");
        return "OK";
        //<<
    }
}
`,
  },
  ca: [
    { ten: { en: 'two seats, three students, one of them twice', vi: 'hai chỗ, ba sinh viên, một người đăng ký hai lần' }, vao: 'open PRJ301 2\nreg An PRJ301\nreg An PRJ301\nreg Binh PRJ301\nreg Hoa PRJ301\nreg An PRJ301\n' },
    { ten: { en: 'an unknown course, a course opened twice, more seats later', vi: 'môn lạ, môn mở hai lần, mở thêm chỗ sau' }, vao: 'reg An SWP391\nopen SWP391 1\nopen SWP391 1\nreg An SWP391\nreg Vy SWP391\nreg Hoa SWP391\nopen SWP391 1\nreg Hoa SWP391\n' },
    { ten: { en: 'the same student in two courses, names of 1 and 11 letters', vi: 'cùng sinh viên hai môn, tên 1 và 11 chữ cái' }, vao: 'open A 1\nopen B 1\nreg X A\nreg X B\nreg X A\nreg Nguyenvanan A\nreg Nguyenvanan B\nopen BC 1\nopen C 1\nreg A BC\nreg AB C\n', an: true },
  ],
  sai: [
    { ten: 'kiểm chỗ trước khi kiểm đã đăng ký', thay: [['RegistrationService.java', 'if (done.contains(key)) {\n            return "ALREADY";\n        }\n        if (seats.free(course) <= 0) {\n            return "FULL";\n        }', 'if (seats.free(course) <= 0) {\n            return "FULL";\n        }\n        if (done.contains(key)) {\n            return "ALREADY";\n        }']] },
    { ten: 'mở lần hai ghi đè số chỗ', thay: [['MemorySeatStore.java', 'seats.put(course, free(course) + count);', 'seats.put(course, count);']] },
    { ten: 'ghép khoá không có dấu ngăn', thay: [['RegistrationService.java', 'student + "/" + course', 'student + course']] },
    { ten: 'nhớ theo sinh viên thay vì theo cặp', thay: [['RegistrationService.java', 'student + "/" + course', 'student']] },
    { ten: 'SMS không cắt', thay: [['SmsNotifier.java', 'text.substring(0, MAX)', 'text']] },
  ],
  dung: [
    { ten: 'tham số final, kho kiểu merge, khoá là List', thay: [['RegistrationService.java', 'SeatStore seats, Notifier notifier) {', 'final SeatStore seats, final Notifier notifier) {'], ['MemorySeatStore.java', 'seats.put(course, free(course) + count);', 'seats.merge(course, count, Integer::sum);'], ['RegistrationService.java', 'Set<String> done', 'Set<java.util.List<String>> done'], ['RegistrationService.java', 'String key = student + "/" + course;', 'java.util.List<String> key = java.util.List.of(student, course);']] },
  ],
  goiY: [
    { en: 'The service keeps two fields, SeatStore seats and Notifier notifier, and never writes "new" for them. Main decides which classes to plug in.', vi: 'Dịch vụ giữ hai trường, SeatStore seats và Notifier notifier, và không bao giờ viết "new" cho chúng. Main quyết định cắm lớp nào vào.' },
    { en: 'Remember a registration by the pair student + course, for example in a Set<String> of "An/PRJ301".', vi: 'Nhớ một lượt đăng ký theo cặp sinh viên + môn, ví dụ trong Set<String> chứa "An/PRJ301".' },
  ],
  loiHayGap: [
    { en: 'Checking the seats first: a student who is already registered gets "FULL" when the class fills up, and thinks the seat was lost.', vi: 'Kiểm chỗ trước: sinh viên đã đăng ký nhận "FULL" khi lớp đầy và tưởng mình mất chỗ.' },
    { en: 'Sending the message before taking the seat: if take() fails, the student has a confirmation without a seat.', vi: 'Gửi tin trước khi lấy chỗ: nếu take() lỗi thì sinh viên có tin xác nhận mà không có chỗ.' },
  ],
  giaiThich: { en: '<p>The direction of the dependency is reversed: the business rule no longer points at the e-mail class; both the rule and the e-mail class point at the interface <code>Notifier</code>. The interfaces are small on purpose: the service cannot open seats, because <code>SeatStore</code> does not offer it. In Spring the container does the job of <code>Main</code>, with the same constructor.</p>', vi: '<p>Chiều phụ thuộc bị đảo lại: luật nghiệp vụ không còn trỏ vào lớp email; cả luật lẫn lớp email cùng trỏ vào interface <code>Notifier</code>. Interface nhỏ là có chủ ý: dịch vụ không thể mở thêm chỗ vì <code>SeatStore</code> không cho phép. Trong Spring, container làm thay việc của <code>Main</code>, vẫn với constructor đó.</p>' },
});

export default moDun({
  slug: 'pro192-n2-1-solid',
  ten: '15.1 Good OO design & SOLID basics',
  de: [de1, de2, de3, de4],
});
