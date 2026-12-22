/** PRO192 · Nâng cao 2 · N2.2 Case study Banking (Java 8, như bài): menu một Scanner + Logout thật, Account tự bảo vệ, chuyển tiền kiểm trước đổi sau, khoá đăng nhập sau 3 lần sai (bài mở số 2 của bài học), lưu file an toàn + mở lại chương trình (bài mở số 3). */
import { moDun, deJava, c, j } from './_chung.mjs';

const de1 = deJava({
  id: 'pro192-bk-menu-mot-scanner',
  tieuDe: { en: 'Banking step 5: one Scanner and a Logout that really leaves the menu', vi: 'Banking bước 5: một Scanner và nút Logout thoát thật khỏi menu' },
  doKho: 'EASY', phut: 25,
  khaiNiem: ['Scanner reads ahead', 'one Scanner per program', 'return leaves a method, not the loop of its caller', 'InputMismatchException'],
  moTa: {
    en: `<p>This is the text menu of the school project, reduced to three classes, with the two bugs of the lesson still inside:</p>
<ol><li>${c('Library.getText')} creates a ${c('new Scanner(System.in)')} on every call. The first one reads ahead and swallows the lines that follow, so piped input crashes with ${c('NoSuchElementException')} (bug 1);</li>
<li>choosing 3 (Logout) sets ${c('current = null')} and returns from ${c('execute')}, but the loop in ${c('run')} goes on (bug 2).</li></ol>
<p>Repair the program. Change ${c('execute')} so that it answers "keep running?" with a ${c('boolean')}, let ${c('run')} stop on ${c('false')}, and share ONE Scanner. A choice that is not a number, or not in the menu, prints ${c('  ! please choose 1-3')} (transaction menu) or ${c('  ! please choose 1-2')} (main menu) and asks again: only the prompt ${c('Please select')}, the menu is not printed a second time.</p>`,
    vi: `<p>Đây là menu chữ của project trường, rút còn ba lớp, còn nguyên hai lỗi trong bài học:</p>
<ol><li>${c('Library.getText')} tạo ${c('new Scanner(System.in)')} ở mỗi lần gọi. Scanner đầu tiên đọc trước và nuốt luôn các dòng sau, nên nạp dữ liệu qua pipe là sập với ${c('NoSuchElementException')} (lỗi 1);</li>
<li>chọn 3 (Logout) gán ${c('current = null')} rồi return khỏi ${c('execute')}, nhưng vòng lặp trong ${c('run')} vẫn chạy tiếp (lỗi 2).</li></ol>
<p>Hãy sửa chương trình. Đổi ${c('execute')} để nó trả lời "chạy tiếp không?" bằng ${c('boolean')}, cho ${c('run')} dừng khi nhận ${c('false')}, và dùng chung MỘT Scanner. Lựa chọn không phải số, hoặc không có trong menu, thì in ${c('  ! please choose 1-3')} (menu giao dịch) hoặc ${c('  ! please choose 1-2')} (menu chính) rồi hỏi lại: chỉ hiện lại lời nhắc ${c('Please select')}, không in lại menu.</p>`,
  },
  yeuCau: { en: ['Keep every menu text and prompt.', 'new Scanner appears once in the whole project.', 'Choosing 3 in the transaction menu goes back to the main menu; choosing 2 there ends the program with "Bye".'], vi: ['Giữ nguyên chữ của menu và lời nhắc.', 'new Scanner chỉ xuất hiện một lần trong cả project.', 'Chọn 3 ở menu giao dịch thì về menu chính; chọn 2 ở menu chính thì kết thúc chương trình với "Bye".'] },
  dauVao: { en: 'Menu choices and amounts, one per line.', vi: 'Lựa chọn menu và số tiền, mỗi dòng một giá trị.' },
  dauRa: { en: 'The menus and the results.', vi: 'Các menu và kết quả.' },
  main: 'BankApp',
  quyTac: [
    { id: 'R1', en: 'exactly one Scanner: Menu.java and BankApp.java create none', vi: 'đúng một Scanner: Menu.java và BankApp.java không tạo', re: String.raw`new\s+Scanner`, file: '^(Menu|BankApp)\\.java$' },
    { id: 'R2', en: 'the Scanner is a static field of Library, not created inside getText', vi: 'Scanner là trường static của Library, không tạo trong getText', re: String.raw`static[^;(]*\bScanner\s+\w+\s*(=\s*new\s+(java\.util\.)?Scanner\b|;)`, file: '^Library\\.java$', need: true },
    { id: 'R3', en: 'the program ends by leaving its loops, not with System.exit', vi: 'chương trình kết thúc bằng cách thoát vòng lặp, không dùng System.exit', re: String.raw`System\s*\.\s*exit` },
  ],
  tep: {
    'Library.java': j`
import java.util.Scanner;

public final class Library {
    //>>
    private static final Scanner IN = new Scanner(System.in);

    //<<
    private Library() {
    }

    public static String getText(String msg) {
        //>> Scanner sc = new Scanner(System.in); // BUG 1: a new Scanner on every call
        //<<
        System.out.print(msg + " : ");
        //>> return sc.nextLine();
        return IN.nextLine().trim();
        //<<
    }
}
`,
    'Menu.java': j`
public abstract class Menu {
    private final String title;
    private final String[] items;

    protected Menu(String title, String... items) {
        this.title = title;
        this.items = items;
    }

    private int getSelected() {
        System.out.println(title);
        for (int i = 0; i < items.length; i++) {
            System.out.println((i + 1) + ". " + items[i]);
        }
        //>> return Integer.parseInt(Library.getText("Please select")); // TODO: a word or a number outside the menu must not get through
        while (true) {
            String s = Library.getText("Please select");
            try {
                int n = Integer.parseInt(s);
                if (n >= 1 && n <= items.length) {
                    return n;
                }
            } catch (NumberFormatException e) {
                // not a number: same message as a wrong number
            }
            System.out.println("  ! please choose 1-" + items.length);
        }
        //<<
    }

    //>> public abstract void execute(int n); // TODO: must be able to say "stop"
    /** Runs one choice. Returns false when this menu must close. */
    public abstract boolean execute(int n);
    //<<

    public void run() {
        //>> while (true) { ⏎     int n = getSelected(); ⏎     execute(n); ⏎ }
        while (execute(getSelected())) {
            // execute did the work; the loop only decides whether to show the menu again
        }
        //<<
    }
}
`,
    'BankApp.java': j`
public class BankApp extends Menu {
    private String current;
    private long balance = 1000;

    public BankApp() {
        super("Virtual Banking", "Login", "Quit");
    }

    @Override
    //>> public void execute(int n) {
    public boolean execute(int n) {
    //<<
        if (n == 1) {
            current = Library.getText("Account name");
            System.out.println("Welcome " + current);
            new TransactionMenu().run();
            //>>
            return true;
            //<<
        }
        //>>
        return false;
        //<<
    }

    private class TransactionMenu extends Menu {
        TransactionMenu() {
            super("Transaction Menu", "Deposit", "Balance", "Logout");
        }

        @Override
        //>> public void execute(int n) {
        public boolean execute(int n) {
        //<<
            switch (n) {
                case 1:
                    balance += Long.parseLong(Library.getText("Amount"));
                    System.out.println("OK");
                    //>> break;
                    return true;
                    //<<
                case 2:
                    System.out.println(current.toUpperCase() + " has " + balance);
                    //>> break;
                    return true;
                    //<<
                default:
                    current = null;
                    System.out.println("Logged out");
                    //>> return; // BUG 2: leaves execute, not the loop in run()
                    return false;
                    //<<
            }
        }
    }

    public static void main(String[] args) {
        new BankApp().run();
        System.out.println("Bye");
    }
}
`,
  },
  ca: [
    { ten: { en: 'login, deposit, balance, logout, quit', vi: 'đăng nhập, nạp, xem số dư, đăng xuất, thoát' }, vao: '1\nAn\n1\n500\n2\n3\n2\n' },
    { ten: { en: 'log out, then another customer logs in and types x once', vi: 'đăng xuất rồi khách khác đăng nhập và gõ nhầm x một lần' }, vao: '1\nAn\n3\n1\nBinh\n2\nx\n3\n2\n' },
    { ten: { en: 'words and wrong numbers at both menus', vi: 'chữ và số sai ở cả hai menu' }, vao: 'one\n0\n3\n1\nHoa\nx\n4\n-1\n\n3\n2\n', an: true },
  ],
  sai: [
    { ten: 'logout vẫn lặp', thay: [['BankApp.java', 'System.out.println("Logged out");\n                    return false;', 'System.out.println("Logged out");\n                    return true;']] },
    { ten: 'logout thoát luôn chương trình', thay: [['BankApp.java', 'new TransactionMenu().run();\n            return true;', 'new TransactionMenu().run();\n            return false;']] },
    { ten: 'in lại cả menu khi chọn sai', thay: [['Menu.java', 'System.out.println("  ! please choose 1-" + items.length);', 'System.out.println("  ! please choose 1-" + items.length);\n            return getSelected();']] },
    { ten: 'nhận số ngoài menu', thay: [['Menu.java', 'if (n >= 1 && n <= items.length) {', 'if (n >= 1) {']] },
  ],
  dung: [
    { ten: 'Scanner gán trong khối static', thay: [['Library.java', 'private static final Scanner IN = new Scanner(System.in);', 'private static final Scanner IN;\n\n    static {\n        IN = new Scanner(System.in);\n    }']] },
  ],
  goiY: [
    { en: 'Bug 1: make the Scanner a private static final field of Library. Every call of getText then continues where the previous one stopped.', vi: 'Lỗi 1: cho Scanner thành trường private static final của Library. Mỗi lần gọi getText sẽ đọc tiếp từ chỗ lần trước dừng.' },
    { en: 'Bug 2: return in execute can only end execute. Let it return false and write the loop as while (execute(getSelected())) in run().', vi: 'Lỗi 2: return trong execute chỉ kết thúc được execute. Cho nó trả false và viết vòng lặp trong run() là while (execute(getSelected())).' },
  ],
  loiHayGap: [
    { en: 'Using System.exit(0) for Logout: the program ends, but the next customer cannot log in.', vi: 'Dùng System.exit(0) cho Logout: chương trình kết thúc, khách sau không đăng nhập được.' },
    { en: 'Checking current == null inside every operation instead of closing the menu: the crash is hidden, the menu for a logged-out customer is still there.', vi: 'Kiểm current == null trong từng thao tác thay vì đóng menu: cú sập bị che đi, menu cho khách đã đăng xuất vẫn còn đó.' },
  ],
  giaiThich: { en: '<p>A <code>Scanner</code> fills its own buffer with more than one line when the input is a pipe or a file. Throwing it away throws the buffered lines away too, so there must be one for the whole program. For Logout, the decision "stop" is made in <code>execute</code> but the loop lives in <code>run</code>: a boolean return value carries the decision from one to the other.</p>', vi: '<p><code>Scanner</code> nạp nhiều hơn một dòng vào bộ đệm riêng khi đầu vào là pipe hoặc tệp. Vứt nó đi là vứt luôn các dòng đã đệm, nên cả chương trình chỉ được có một cái. Với Logout, quyết định "dừng" nằm ở <code>execute</code> còn vòng lặp nằm ở <code>run</code>: giá trị trả về boolean chuyển quyết định từ chỗ này sang chỗ kia.</p>' },
});

const de2 = deJava({
  id: 'pro192-bk-account-tu-bao-ve',
  tieuDe: { en: 'Banking step 1: an Account that guards its own money', vi: 'Banking bước 1: Account tự bảo vệ tiền của mình' },
  doKho: 'MEDIUM', phut: 30,
  khaiNiem: ['encapsulation without public setters', 'money as long', 'checked vs unchecked exception', 'validate before changing'],
  moTa: {
    en: `<p>In the original model anyone could call ${c('setBalance(1000000)')}, a deposit of -500 was accepted and money was a ${c('double')}. Write the new ${c('Account')}:</p>
<ul><li>${c('accNo')} and ${c('owner')} never change; ${c('balance')} is a ${c('long')} (whole VND) and has no setter;</li>
<li>${c('deposit(long amount)')} and ${c('withdraw(long amount)')} refuse an amount that is not positive with ${c('IllegalArgumentException("Amount must be greater than 0")')};</li>
<li>${c('withdraw')} throws the given checked ${c('InsufficientFundsException(balance, amount)')} when the money is not enough;</li>
<li>${c('toString()')}: ${c('1001 An 800000 VND')}.</li></ul>
<p>A refused operation changes nothing. The grader also looks at the class by reflection: private fields, no ${c('setBalance')}, no ${c('setAccNo')}.</p>`,
    vi: `<p>Ở model gốc, ai cũng gọi được ${c('setBalance(1000000)')}, nạp -500 vẫn được nhận và tiền là ${c('double')}. Viết ${c('Account')} mới:</p>
<ul><li>${c('accNo')} và ${c('owner')} không bao giờ đổi; ${c('balance')} là ${c('long')} (đồng nguyên) và không có setter;</li>
<li>${c('deposit(long amount)')} và ${c('withdraw(long amount)')} từ chối số tiền không dương bằng ${c('IllegalArgumentException("Amount must be greater than 0")')};</li>
<li>${c('withdraw')} ném ngoại lệ checked cho sẵn ${c('InsufficientFundsException(balance, amount)')} khi không đủ tiền;</li>
<li>${c('toString()')}: ${c('1001 An 800000 VND')}.</li></ul>
<p>Thao tác bị từ chối thì không đổi gì. Máy chấm còn soi lớp bằng reflection: trường private, không có ${c('setBalance')}, không có ${c('setAccNo')}.</p>`,
  },
  yeuCau: { en: ['Do not change Main.java and InsufficientFundsException.java.', 'One private method checks "amount > 0"; deposit and withdraw both call it.'], vi: ['Không sửa Main.java và InsufficientFundsException.java.', 'Một phương thức private kiểm "amount > 0"; deposit và withdraw cùng gọi nó.'] },
  dauVao: { en: 'First line: owner and opening balance. Then d amount or w amount.', vi: 'Dòng đầu: chủ tài khoản và số dư mở. Sau đó d số_tiền hoặc w số_tiền.' },
  dauRa: { en: 'The shape of the class, then one line per operation.', vi: 'Hình dạng của lớp, rồi mỗi thao tác một dòng.' },
  main: 'KiemTra', kiem: true,
  quyTac: [{ id: 'R1', en: 'money is never a double or float', vi: 'tiền không bao giờ là double hay float', re: String.raw`\b(double|float|Double|Float)\b`, file: '^Account\\.java$' },
    { id: 'R2', en: 'accNo never changes: private final', vi: 'accNo không bao giờ đổi: private final', re: String.raw`(private\s+final|final\s+private)\s+\w+\s+accNo\b`, file: '^Account\\.java$', need: true },
    { id: 'R3', en: 'owner never changes: private final', vi: 'owner không bao giờ đổi: private final', re: String.raw`(private\s+final|final\s+private)\s+\w+\s+owner\b`, file: '^Account\\.java$', need: true },
    { id: 'R4', en: 'no method writes the balance directly (setBalance, updateBalance…)', vi: 'không phương thức nào ghi thẳng số dư (setBalance, updateBalance…)', re: String.raw`void\s+\w*[Bb]alance\s*\(`, file: '^Account\\.java$' },
  ],
  harness: {
    'KiemTra.java': j`
/** Grader: do not edit. Looks at Account, then runs Main. */
public class KiemTra {
    public static void main(String[] args) {
        System.out.println(Kiem.tatCaPrivate("Account"));
        System.out.println(Kiem.phuongThuc("Account", "setBalance", 1));
        System.out.println(Kiem.phuongThuc("Account", "setAccNo", 1));
        Main.main(args);
    }
}
`,
  },
  tep: {
    'InsufficientFundsException.java': j`
// GIVEN: do not change.
public class InsufficientFundsException extends Exception {
    public InsufficientFundsException(long balance, long amount) {
        super("Not enough money: balance " + balance + ", requested " + amount);
    }
}
`,
    'Main.java': j`
import java.util.Scanner;

// GIVEN: do not change.
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] first = sc.nextLine().trim().split("\\s+");
        Account a = new Account(1001, first[0], Long.parseLong(first[1]));
        System.out.println("opened " + a);
        while (sc.hasNextLine()) {
            String line = sc.nextLine().trim();
            if (line.isEmpty()) {
                continue;
            }
            String[] p = line.split("\\s+");
            long amount = Long.parseLong(p[1]);
            try {
                if (p[0].equals("d")) {
                    a.deposit(amount);
                } else {
                    a.withdraw(amount);
                }
                System.out.println("ok      " + a);
            } catch (IllegalArgumentException e) {
                System.out.println("bad     " + e.getMessage() + " | " + a.getBalance());
            } catch (InsufficientFundsException e) {
                System.out.println("refused " + e.getMessage() + " | " + a.getBalance());
            }
        }
    }
}
`,
    'Account.java': j`
public class Account {
    private final int accNo;
    private final String owner;
    private long balance;

    public Account(int accNo, String owner, long balance) {
        this.accNo = accNo;
        this.owner = owner;
        this.balance = balance;
    }

    public int getAccNo() {
        return accNo;
    }

    public String getOwner() {
        return owner;
    }

    public long getBalance() {
        return balance;
    }

    public void deposit(long amount) {
        requirePositive(amount);
        balance += amount;
    }

    public void withdraw(long amount) throws InsufficientFundsException {
        requirePositive(amount);
        if (amount > balance) {
            throw new InsufficientFundsException(balance, amount);
        }
        balance -= amount;
    }

    private static void requirePositive(long amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("Amount must be greater than 0");
        }
    }

    @Override
    public String toString() {
        return accNo + " " + owner + " " + balance + " VND";
    }
}
`,
  },
  khoiDau: {
    'Account.java': `
// The model of the school project, shortened. TODO: guard the money.
public class Account {
    private int accNo;
    private String owner;
    private double balance;

    public Account(int accNo, String owner, double balance) {
        this.accNo = accNo;
        this.owner = owner;
        this.balance = balance;
    }

    public void setAccNo(int accNo) {
        this.accNo = accNo;
    }

    public void setBalance(double balance) {
        this.balance = balance;
    }

    public double getBalance() {
        return balance;
    }

    public double deposit(double amount) {
        return balance += amount;
    }

    public double withdraw(double amount) throws InsufficientFundsException {
        if (balance - amount < 0) {
            throw new RuntimeException("Not enough money..");
        }
        return balance -= amount;
    }

    @Override
    public String toString() {
        return accNo + " " + owner + " " + balance + " VND";
    }
}
`,
  },
  ca: [
    { ten: { en: 'the probes of the lesson', vi: 'các phép dò của bài học' }, vao: 'An 1000000\nd -500\nw 5000000\nw 200000\nd 0\n' },
    { ten: { en: 'withdraw everything, then one more dong', vi: 'rút hết, rồi rút thêm một đồng' }, vao: 'Binh 300\nw 300\nw 1\nw -1\nd 1\n' },
    { ten: { en: 'an amount above the int range, zero opening balance', vi: 'số tiền vượt miền int, số dư mở bằng 0' }, vao: 'Hoa 0\nw 0\nd 3000000000\nw 2999999999\nw 2\n', an: true },
  ],
  sai: [
    { ten: 'có updateBalance', thay: [['Account.java', 'public void deposit(long amount) {', 'public void updateBalance(long b) {\n        balance = b;\n    }\n\n    public void deposit(long amount) {']] },
    { ten: 'owner đổi được', thay: [['Account.java', 'private final String owner;', 'private String owner;']] },
    { ten: 'không cho rút hết', thay: [['Account.java', 'if (amount > balance) {', 'if (amount >= balance) {']] },
    { ten: 'nhận số 0', thay: [['Account.java', 'if (amount <= 0) {', 'if (amount < 0) {']] },
    { ten: 'withdraw quên kiểm số dương', thay: [['Account.java', 'throws InsufficientFundsException {\n        requirePositive(amount);', 'throws InsufficientFundsException {']] },
  ],
  dung: [
    { ten: 'final private, khai báo đảo thứ tự', thay: [['Account.java', 'private final int accNo;\n    private final String owner;\n    private long balance;', 'private long balance;\n    final private String owner;\n    final private int accNo;']] },
  ],
  goiY: [
    { en: 'Order inside withdraw: is the amount positive? is there enough? only then change the balance.', vi: 'Thứ tự trong withdraw: số tiền có dương không? có đủ không? rồi mới đổi số dư.' },
    { en: 'Delete the setters completely: if a method does not exist, no code can misuse it.', vi: 'Xoá hẳn các setter: phương thức không tồn tại thì không code nào dùng sai được.' },
  ],
  loiHayGap: [
    { en: 'Subtracting first and checking afterwards: when the exception is thrown the balance is already wrong.', vi: 'Trừ trước rồi mới kiểm: lúc ngoại lệ ném ra thì số dư đã sai rồi.' },
    { en: 'Keeping double "because it also works": 0.1 + 0.2 gives 0.30000000000000004, and a bank adds up millions of such errors.', vi: 'Giữ double "vì vẫn chạy": 0.1 + 0.2 ra 0.30000000000000004, và ngân hàng cộng dồn hàng triệu sai số như vậy.' },
  ],
  giaiThich: { en: '<p>Two kinds of "no": a negative amount is a mistake of the caller (unchecked exception, the program should be fixed), "not enough money" is a normal event of banking (checked exception, the caller must handle it). The balance changes in two methods only, so the rule is checked at every door.</p>', vi: '<p>Có hai kiểu "không": số tiền âm là lỗi của nơi gọi (ngoại lệ unchecked, phải sửa chương trình), còn "không đủ tiền" là chuyện thường của ngân hàng (ngoại lệ checked, nơi gọi buộc phải xử lý). Số dư chỉ đổi trong hai phương thức nên cửa nào cũng có luật canh.</p>' },
});

const de3 = deJava({
  id: 'pro192-bk-chuyen-tien',
  tieuDe: { en: 'Banking step 4: a transfer that fails before any money moves', vi: 'Banking bước 4: chuyển tiền, hỏng thì hỏng trước khi tiền dịch chuyển' },
  doKho: 'MEDIUM', phut: 35,
  khaiNiem: ['service layer', 'check everything that can fail first', 'signed log entries', 'the sum of money is an invariant'],
  moTa: {
    en: `<p>Finish ${c('BankService')} of the refactored project. ${c('transfer(from, to, amount)')} follows the discipline of the lesson: check everything that can fail, then change. The checks, in this order, each with its own ${c('BankException')}:</p>
<ol><li>the amount is positive: ${c('Amount must be greater than 0')};</li>
<li>the two numbers differ: ${c('Cannot transfer to the same account')};</li>
<li>the source exists, then the target exists: ${c('Account 1009 does not exist')};</li>
<li>the source has enough money: ${c('Not enough money: balance 300, requested 500')}.</li></ol>
<p>A successful transfer writes TWO log lines: ${c('1001 OUT -300 balance 700')} then ${c('1002 IN +300 balance 800')}. A refused transfer writes none. The given ${c('Main')} prints the total money of the bank after every command: it must never change.</p>`,
    vi: `<p>Viết nốt ${c('BankService')} của project đã tái cấu trúc. ${c('transfer(from, to, amount)')} theo đúng kỷ luật của bài: kiểm hết những gì có thể hỏng, rồi mới thay đổi. Các phép kiểm theo thứ tự này, mỗi phép một ${c('BankException')} riêng:</p>
<ol><li>số tiền dương: ${c('Amount must be greater than 0')};</li>
<li>hai số tài khoản khác nhau: ${c('Cannot transfer to the same account')};</li>
<li>tài khoản nguồn tồn tại, rồi tài khoản đích tồn tại: ${c('Account 1009 does not exist')};</li>
<li>tài khoản nguồn đủ tiền: ${c('Not enough money: balance 300, requested 500')}.</li></ol>
<p>Chuyển thành công thì ghi HAI dòng nhật ký: ${c('1001 OUT -300 balance 700')} rồi ${c('1002 IN +300 balance 800')}. Bị từ chối thì không ghi dòng nào. ${c('Main')} cho sẵn in tổng tiền của ngân hàng sau mỗi lệnh: con số đó không bao giờ được đổi.</p>`,
  },
  yeuCau: { en: ['Do not change Main.java, Account.java and BankException.java.', 'BankService prints nothing: it throws or it returns.'], vi: ['Không sửa Main.java, Account.java và BankException.java.', 'BankService không in gì: hoặc ném ngoại lệ, hoặc trả kết quả.'] },
  dauVao: { en: 'Line 1: opening balances (accounts 1001, 1002, …). Then "from to amount" per line.', vi: 'Dòng 1: các số dư mở (tài khoản 1001, 1002, …). Sau đó mỗi dòng "nguồn đích số_tiền".' },
  dauRa: { en: 'The result of each transfer with the total, then the log.', vi: 'Kết quả từng lần chuyển kèm tổng tiền, rồi nhật ký.' },
  main: 'Main',
  quyTac: [{ id: 'R1', en: 'the service never prints', vi: 'service không in', re: String.raw`System\s*\.\s*(out|err)`, file: '^BankService\\.java$' }],
  tep: {
    'BankException.java': j`
// GIVEN: do not change.
public class BankException extends Exception {
    public BankException(String message) {
        super(message);
    }
}
`,
    'Account.java': j`
// GIVEN: do not change. deposit and withdraw do not check anything here: the service owns the rules.
public class Account {
    private final int accNo;
    private long balance;

    public Account(int accNo, long balance) {
        this.accNo = accNo;
        this.balance = balance;
    }

    public int getAccNo() {
        return accNo;
    }

    public long getBalance() {
        return balance;
    }

    public void deposit(long amount) {
        balance += amount;
    }

    public void withdraw(long amount) {
        balance -= amount;
    }
}
`,
    'Main.java': j`
import java.util.Scanner;

// GIVEN: do not change.
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        BankService bank = new BankService();
        int no = 1001;
        for (String s : sc.nextLine().trim().split("\\s+")) {
            bank.open(new Account(no++, Long.parseLong(s)));
        }
        System.out.println("total " + bank.total());
        while (sc.hasNextLine()) {
            String line = sc.nextLine().trim();
            if (line.isEmpty()) {
                continue;
            }
            String[] p = line.split("\\s+");
            String result;
            try {
                bank.transfer(Integer.parseInt(p[0]), Integer.parseInt(p[1]), Long.parseLong(p[2]));
                result = "ok";
            } catch (BankException e) {
                result = "! " + e.getMessage();
            }
            System.out.println(line + " => " + result + " | total " + bank.total());
        }
        System.out.println("LOG");
        for (String s : bank.log()) {
            System.out.println(s);
        }
    }
}
`,
    'BankService.java': j`
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class BankService {
    private final Map<Integer, Account> accounts = new LinkedHashMap<Integer, Account>();
    private final List<String> log = new ArrayList<String>();

    public void open(Account a) {
        accounts.put(a.getAccNo(), a);
    }

    public long total() {
        long sum = 0;
        for (Account a : accounts.values()) {
            sum += a.getBalance();
        }
        return sum;
    }

    public List<String> log() {
        return Collections.unmodifiableList(log);
    }

    private Account find(int accNo) throws BankException {
        //>> return accounts.get(accNo); // TODO: a missing account is a BankException, not null
        Account a = accounts.get(accNo);
        if (a == null) {
            throw new BankException("Account " + accNo + " does not exist");
        }
        return a;
        //<<
    }

    public void transfer(int fromNo, int toNo, long amount) throws BankException {
        //>> // TODO: this is the order of the original project; put every check before the first change ⏎ find(fromNo).withdraw(amount); ⏎ find(toNo).deposit(amount);
        if (amount <= 0) {
            throw new BankException("Amount must be greater than 0");
        }
        if (fromNo == toNo) {
            throw new BankException("Cannot transfer to the same account");
        }
        Account from = find(fromNo);
        Account to = find(toNo);
        if (amount > from.getBalance()) {
            throw new BankException("Not enough money: balance " + from.getBalance() + ", requested " + amount);
        }
        from.withdraw(amount);
        to.deposit(amount);
        log.add(fromNo + " OUT -" + amount + " balance " + from.getBalance());
        log.add(toNo + " IN +" + amount + " balance " + to.getBalance());
        //<<
    }
}
`,
  },
  khoiDauLoi: false,
  ca: [
    { ten: { en: 'a good transfer, then the attack of the lesson: minus 300', vi: 'một lần chuyển đúng, rồi đòn tấn công trong bài: âm 300' }, vao: '1000 500\n1001 1002 300\n1001 1002 -300\n1002 1001 800\n1001 1002 1501\n' },
    { ten: { en: 'missing accounts and the same account', vi: 'tài khoản không có và cùng một tài khoản' }, vao: '300 0 50\n1001 1009 100\n1009 1001 100\n1002 1002 0\n1003 1003 10\n1001 1003 500\n' },
    { ten: { en: 'order of the checks, whole balance', vi: 'thứ tự các phép kiểm, chuyển hết số dư' }, vao: '10 20\n1008 1009 5\n1008 1008 5\n1008 1008 0\n1001 1002 10\n1001 1002 1\n1001 1009 999\n', an: true },
  ],
  sai: [
    { ten: 'tìm tài khoản đích sau khi đã trừ tiền', thay: [['BankService.java', '        Account to = find(toNo);\n', ''], ['BankService.java', 'to.deposit(amount);', 'Account to = find(toNo);\n        to.deposit(amount);']] },
    { ten: 'quên cùng tài khoản', thay: [['BankService.java', 'if (fromNo == toNo) {', 'if (false) {']] },
    { ten: 'không cho chuyển hết số dư', thay: [['BankService.java', 'if (amount > from.getBalance()) {', 'if (amount >= from.getBalance()) {']] },
  ],
  goiY: [
    { en: 'Call find for both accounts before any withdraw. If the target is missing, the exception leaves the method while both balances are still untouched.', vi: 'Gọi find cho cả hai tài khoản trước mọi withdraw. Nếu thiếu tài khoản đích, ngoại lệ thoát khỏi phương thức khi hai số dư còn nguyên.' },
    { en: 'Write the two log lines at the very end, when nothing can fail any more.', vi: 'Ghi hai dòng nhật ký ở cuối cùng, khi không còn gì có thể hỏng.' },
  ],
  loiHayGap: [
    { en: 'find(from).withdraw(…) and then find(to): a typo in the target number makes the money disappear. The total printed by Main shows it at once.', vi: 'find(from).withdraw(…) rồi mới find(to): gõ sai số tài khoản đích là tiền biến mất. Dòng tổng Main in ra lộ ngay.' },
    { en: 'Accepting a negative amount: the "sender" receives money and the "receiver" loses it.', vi: 'Nhận số tiền âm: "người gửi" lại được tiền còn "người nhận" bị mất.' },
  ],
  giaiThich: { en: '<p>Before the first change every reason to refuse has been checked, so an exception always leaves the bank as it was. The total is an invariant, a fact that is true before and after every operation; printing it is a cheap test that finds this kind of bug. In a database application a transaction gives the same protection against a crash in the middle.</p>', vi: '<p>Trước thay đổi đầu tiên, mọi lý do từ chối đã được kiểm, nên ngoại lệ luôn để ngân hàng y như cũ. Tổng tiền là một bất biến, một điều đúng trước và sau mọi thao tác; in nó ra là phép thử rẻ tiền mà bắt đúng loại lỗi này. Trong ứng dụng có cơ sở dữ liệu, transaction cho cùng sự bảo vệ đó khi máy sập giữa chừng.</p>' },
});

const de4 = deJava({
  id: 'pro192-bk-khoa-dang-nhap',
  tieuDe: { en: 'Banking open exercise: lock the login after three wrong passwords', vi: 'Banking bài mở: khoá đăng nhập sau ba lần sai mật khẩu' },
  doKho: 'HARD', phut: 40,
  khaiNiem: ['injected Clock', 'state per account', 'one message for every wrong login', 'boundary of a time window'],
  moTa: {
    en: `<p>The lesson leaves this exercise open: "lock after 3 wrong passwords". Write ${c('LoginGuard')} with the rules below. Time comes only from the ${c('Clock')} given to the constructor, so the grader can move it forward.</p>
<ul><li>unknown account or wrong password: return ${c('WRONG')}. The two cases look the same to the user, so nobody can find out which numbers exist;</li>
<li>the third wrong password in a row on an existing account locks it for 15 minutes: that attempt itself still returns ${c('WRONG')}, the next ones return ${c('LOCKED')};</li>
<li>while the account is locked every attempt returns ${c('LOCKED')}, even with the correct password, and does not make the lock longer;</li>
<li>exactly 15 minutes after the third wrong attempt the lock is over and counting starts again from 0;</li>
<li>a correct password returns ${c('OK')} and resets the counter to 0.</li></ul>`,
    vi: `<p>Bài học để ngỏ bài này: "khoá sau 3 lần sai mật khẩu". Viết ${c('LoginGuard')} theo các luật dưới đây. Thời gian chỉ lấy từ ${c('Clock')} đưa vào constructor, để máy chấm tua được đồng hồ.</p>
<ul><li>tài khoản không có hoặc sai mật khẩu: trả ${c('WRONG')}. Người dùng thấy hai trường hợp y hệt nhau nên không ai dò được số tài khoản nào tồn tại;</li>
<li>lần sai thứ ba liên tiếp trên một tài khoản có thật thì khoá nó 15 phút: chính lần đó vẫn trả ${c('WRONG')}, các lần sau trả ${c('LOCKED')};</li>
<li>trong lúc khoá, lần thử nào cũng trả ${c('LOCKED')}, kể cả mật khẩu đúng, và không kéo dài thêm thời gian khoá;</li>
<li>đúng 15 phút sau lần sai thứ ba thì hết khoá và đếm lại từ 0;</li>
<li>mật khẩu đúng trả ${c('OK')} và đưa bộ đếm về 0.</li></ul>`,
  },
  yeuCau: { en: ['Do not change Main.java and TestClock.java.', 'No LocalDateTime.now() or System.currentTimeMillis() without the clock.'], vi: ['Không sửa Main.java và TestClock.java.', 'Không LocalDateTime.now() hay System.currentTimeMillis() mà bỏ qua clock.'] },
  dauVao: { en: 'login accNo password | wait minutes. Accounts: 1001 / an123 and 1002 / binh456.', vi: 'login số_tk mật_khẩu | wait số_phút. Tài khoản: 1001 / an123 và 1002 / binh456.' },
  dauRa: { en: 'Time and result of every login.', vi: 'Giờ và kết quả của mỗi lần đăng nhập.' },
  main: 'Main',
  quyTac: [{ id: 'R1', en: 'the time always comes from the injected clock', vi: 'thời gian luôn lấy từ clock được đưa vào', re: String.raw`\b(LocalDateTime|LocalDate|LocalTime|Instant|ZonedDateTime|OffsetDateTime)\s*\.\s*now\s*\(\s*\)|currentTimeMillis|nanoTime|new\s+Date\s*\(|systemDefaultZone|systemUTC`, file: '^LoginGuard\\.java$' }],
  tep: {
    'TestClock.java': j`
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;

// GIVEN: do not change. A clock that a test can move forward (exercise 1 of the lesson).
public class TestClock extends Clock {
    private Instant now;
    private final ZoneId zone;

    public TestClock(String isoInstant, ZoneId zone) {
        this.now = Instant.parse(isoInstant);
        this.zone = zone;
    }

    public void plusMinutes(long minutes) {
        now = now.plusSeconds(minutes * 60);
    }

    @Override
    public ZoneId getZone() {
        return zone;
    }

    @Override
    public Clock withZone(ZoneId z) {
        return new TestClock(now.toString(), z);
    }

    @Override
    public Instant instant() {
        return now;
    }
}
`,
    'Main.java': j`
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;

// GIVEN: do not change.
public class Main {
    public static void main(String[] args) {
        Map<Integer, String> passwords = new HashMap<Integer, String>();
        passwords.put(1001, "an123");
        passwords.put(1002, "binh456");
        TestClock clock = new TestClock("2026-10-15T01:00:00Z", ZoneId.of("Asia/Ho_Chi_Minh"));
        LoginGuard guard = new LoginGuard(passwords, clock);
        Scanner sc = new Scanner(System.in);
        while (sc.hasNextLine()) {
            String line = sc.nextLine().trim();
            if (line.isEmpty()) {
                continue;
            }
            String[] p = line.split("\\s+");
            if (p[0].equals("wait")) {
                clock.plusMinutes(Long.parseLong(p[1]));
            } else {
                System.out.println(LocalTime.now(clock) + " " + p[1] + " " + guard.login(Integer.parseInt(p[1]), p[2]));
            }
        }
    }
}
`,
    'LoginGuard.java': j`
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

public class LoginGuard {
    private static final int MAX_WRONG = 3;
    private static final Duration LOCK_TIME = Duration.ofMinutes(15);

    private final Map<Integer, String> passwords;
    private final Clock clock;
    //>> // TODO: remember, for each account, how many wrong attempts in a row and until when it is locked
    private final Map<Integer, Integer> wrong = new HashMap<Integer, Integer>();
    private final Map<Integer, Instant> lockedUntil = new HashMap<Integer, Instant>();
    //<<

    public LoginGuard(Map<Integer, String> passwords, Clock clock) {
        this.passwords = passwords;
        this.clock = clock;
    }

    /** Returns "OK", "WRONG" or "LOCKED". */
    public String login(int accNo, String password) {
        //>> return password.equals(passwords.get(accNo)) ? "OK" : "WRONG"; // TODO: the lock
        String expected = passwords.get(accNo);
        if (expected == null) {
            return "WRONG";
        }
        Instant now = clock.instant();
        Instant until = lockedUntil.get(accNo);
        if (until != null) {
            if (now.isBefore(until)) {
                return "LOCKED";
            }
            lockedUntil.remove(accNo);
            wrong.remove(accNo);
        }
        if (expected.equals(password)) {
            wrong.remove(accNo);
            return "OK";
        }
        Integer before = wrong.get(accNo);
        int count = before == null ? 1 : before + 1;
        wrong.put(accNo, count);
        if (count >= MAX_WRONG) {
            lockedUntil.put(accNo, now.plus(LOCK_TIME));
        }
        return "WRONG";
        //<<
    }
}
`,
  },
  ca: [
    { ten: { en: 'three wrong, locked, still locked at 14 minutes, open at 15', vi: 'sai ba lần, bị khoá, phút 14 vẫn khoá, phút 15 mở' }, vao: 'login 1001 x\nlogin 1001 y\nlogin 1001 z\nlogin 1001 an123\nlogin 1002 binh456\nwait 14\nlogin 1001 an123\nwait 1\nlogin 1001 an123\n' },
    { ten: { en: 'a correct password resets the counter; an unknown account never locks', vi: 'đúng mật khẩu thì đếm lại; tài khoản không có thì không khoá' }, vao: 'login 1002 a\nlogin 1002 b\nlogin 1002 binh456\nlogin 1002 a\nlogin 1002 b\nlogin 1002 binh456\nlogin 1009 a\nlogin 1009 a\nlogin 1009 a\nlogin 1009 a\n' },
    { ten: { en: 'attempts during the lock do not extend it; after the lock counting starts at 0', vi: 'thử trong lúc khoá không kéo dài khoá; hết khoá đếm lại từ 0' }, vao: 'login 1001 x\nwait 5\nlogin 1001 x\nwait 5\nlogin 1001 x\nwait 10\nlogin 1001 x\nwait 5\nlogin 1001 x\nlogin 1001 x\nlogin 1001 an123\nlogin 1001 q\nlogin 1001 q\nlogin 1001 q\nlogin 1001 an123\n', an: true },
  ],
  sai: [
    { ten: 'biên 15 phút', thay: [['LoginGuard.java', 'if (now.isBefore(until)) {', 'if (!now.isAfter(until)) {']] },
    { ten: 'thử lúc khoá kéo dài khoá', thay: [['LoginGuard.java', 'return "LOCKED";', 'lockedUntil.put(accNo, now.plus(LOCK_TIME)); return "LOCKED";']] },
    { ten: 'hết khoá không đếm lại', thay: [['LoginGuard.java', 'lockedUntil.remove(accNo);\n            wrong.remove(accNo);', 'lockedUntil.remove(accNo);']] },
    { ten: 'mật khẩu đúng không đưa bộ đếm về 0', thay: [['LoginGuard.java', 'wrong.remove(accNo);\n            return "OK";', 'return "OK";']] },
  ],
  dung: [
    { ten: "có hàm riêng now()", thay: [["LoginGuard.java", "Instant now = clock.instant();", "Instant now = now();"], ["LoginGuard.java", "    /** Returns \"OK\"", "    private Instant now() {\n        return clock.instant();\n    }\n\n    /** Returns \"OK\""]] },
  ],
  goiY: [
    { en: 'Two maps with the account number as key are enough: the number of wrong attempts in a row, and the Instant at which the lock ends.', vi: 'Hai map với khoá là số tài khoản là đủ: số lần sai liên tiếp, và thời điểm Instant hết khoá.' },
    { en: 'Check the lock before the password. now.isBefore(until) is true during the lock and false exactly at its end.', vi: 'Kiểm khoá trước khi kiểm mật khẩu. now.isBefore(until) đúng trong lúc khoá và sai đúng vào lúc hết khoá.' },
  ],
  loiHayGap: [
    { en: 'Returning "LOCKED" only for a wrong password during the lock: an attacker who guesses the password at that moment gets in.', vi: 'Trong lúc khoá chỉ trả "LOCKED" khi sai mật khẩu: kẻ tấn công đoán trúng đúng lúc đó sẽ vào được.' },
    { en: 'Forgetting to clear the counter when the lock ends: the first typo afterwards locks the customer again.', vi: 'Quên xoá bộ đếm khi hết khoá: gõ nhầm một lần sau đó là khách bị khoá tiếp.' },
    { en: 'Answering "no such account" for 1009: the message tells a stranger which account numbers are real.', vi: 'Trả lời "không có tài khoản" với 1009: câu đó cho người lạ biết số tài khoản nào có thật.' },
  ],
  giaiThich: { en: '<p>The guard keeps its state per account and asks the injected clock for the time, so "wait 15 minutes" costs the test nothing. The lock slows down guessing: with 3 attempts per 15 minutes a program can try fewer than 300 passwords a day. The price is that a stranger can lock a customer out on purpose, which is why real banks combine it with other signals.</p>', vi: '<p>Lớp này giữ trạng thái riêng cho từng tài khoản và hỏi giờ từ clock được đưa vào, nên "chờ 15 phút" không tốn giây nào khi test. Khoá làm chậm việc dò mật khẩu: 3 lần mỗi 15 phút thì một chương trình thử được chưa tới 300 mật khẩu mỗi ngày. Cái giá là người lạ có thể cố tình làm khách bị khoá, vì thế ngân hàng thật dùng kèm các dấu hiệu khác.</p>' },
});

const de5 = deJava({
  id: 'pro192-bk-luu-file-an-toan',
  tieuDe: { en: 'Banking step 6: accounts that survive a restart, saved through a temporary file', vi: 'Banking bước 6: tài khoản sống qua lần mở lại, lưu qua tệp tạm' },
  doKho: 'HARD', phut: 45,
  khaiNiem: ['repository over a text file', 'next number = max + 1', 'split with -1', 'write to a temporary file, then replace', 'a broken line must not hide'],
  moTa: {
    en: `<p>The original project forgets everything when it stops and starts again at 1001. Write ${c('FileAccountStore')}, which keeps the accounts in ${c('accounts.txt')}, one line ${c('accNo|owner|balance|note')} each, encoded in UTF-8. The note may be empty.</p>
<ul><li>the constructor loads the file when it exists. A line that does not have four fields, or whose number or balance is not a number, is skipped and counted: ${c('getSkipped()')};</li>
<li>${c('open(owner, balance, note)')}: number = the highest number in the store + 1 (1001 for an empty store); a ${c('|')} in the owner or the note is replaced by ${c('/')}; then everything is saved;</li>
<li>${c('close(accNo)')}: removes the account, saves, returns whether it existed;</li>
<li>saving writes ALL accounts to ${c('accounts.tmp')} first, then moves that file over ${c('accounts.txt')}. A crash in the middle of writing leaves the old file whole. No ${c('accounts.tmp')} remains afterwards.</li></ul>
<p>The grader starts the program twice in the same folder, and one case begins with a file that already contains damaged lines. Note: the first save writes only the accounts that could be read, so the damaged lines are gone. A real bank copies the file aside before that.</p>`,
    vi: `<p>Project gốc quên sạch khi dừng và lại bắt đầu từ 1001. Viết ${c('FileAccountStore')} giữ tài khoản trong ${c('accounts.txt')}, mỗi dòng ${c('accNo|owner|balance|note')}, mã hoá UTF-8. Ghi chú có thể trống.</p>
<ul><li>constructor nạp tệp nếu có. Dòng không đủ bốn trường, hoặc số tài khoản hay số dư không phải số, thì bỏ qua và đếm lại: ${c('getSkipped()')};</li>
<li>${c('open(owner, balance, note)')}: số tài khoản = số lớn nhất trong kho + 1 (kho rỗng thì 1001); dấu ${c('|')} trong tên chủ hay ghi chú được thay bằng ${c('/')}; rồi lưu tất cả;</li>
<li>${c('close(accNo)')}: xoá tài khoản, lưu, trả về tài khoản đó có tồn tại không;</li>
<li>khi lưu, ghi TOÀN BỘ tài khoản vào ${c('accounts.tmp')} trước, rồi chuyển tệp đó đè lên ${c('accounts.txt')}. Sập giữa lúc ghi thì tệp cũ vẫn nguyên. Lưu xong không còn ${c('accounts.tmp')}.</li></ul>
<p>Máy chấm khởi động chương trình hai lần trong cùng một thư mục, và có một ca bắt đầu với tệp đã chứa sẵn vài dòng hỏng. Lưu ý: lần lưu đầu tiên chỉ ghi các tài khoản đọc được, nên dòng hỏng mất hẳn. Ngân hàng thật chép tệp cũ ra chỗ khác trước khi ghi.</p>`,
  },
  yeuCau: { en: ['Do not change Main.java and Account.java.', 'Java 8 only; use try-with-resources for every reader and writer.'], vi: ['Không sửa Main.java và Account.java.', 'Chỉ dùng Java 8; mọi reader và writer đều mở bằng try-with-resources.'] },
  dauVao: { en: 'open owner;balance;note | close accNo | list.', vi: 'open chủ;số_dư;ghi_chú | close số_tk | list.' },
  dauRa: { en: 'The result of each command, then the raw content of accounts.txt.', vi: 'Kết quả từng lệnh, rồi nội dung thô của accounts.txt.' },
  main: 'Main', release: 8,
  quyTac: [
    { id: 'R1', en: 'saving goes through a temporary file that is moved over the old one', vi: 'lưu qua một tệp tạm rồi chuyển đè lên tệp cũ', re: String.raw`Files\s*\.\s*move\s*\(|\.\s*renameTo\s*\(`, file: '^FileAccountStore\\.java$', need: true },
    { id: 'R2', en: 'the encoding is given explicitly (UTF-8)', vi: 'ghi rõ bảng mã (UTF-8)', re: String.raw`UTF_8|"(?:UTF-?8|utf-?8)"`, chuoi: true, file: '^FileAccountStore\\.java$', need: true },
  ],
  tep: {
    'Account.java': j`
// GIVEN: do not change.
public class Account {
    private final int accNo;
    private final String owner;
    private final long balance;
    private final String note;

    public Account(int accNo, String owner, long balance, String note) {
        this.accNo = accNo;
        this.owner = owner;
        this.balance = balance;
        this.note = note;
    }

    public int getAccNo() {
        return accNo;
    }

    public String getOwner() {
        return owner;
    }

    public long getBalance() {
        return balance;
    }

    public String getNote() {
        return note;
    }
}
`,
    'Main.java': j`
import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.Scanner;

// GIVEN: do not change.
public class Main {
    public static void main(String[] args) throws IOException {
        File file = new File("accounts.txt");
        FileAccountStore store = new FileAccountStore(file);
        System.out.println("loaded " + store.all().size() + ", skipped " + store.getSkipped());
        Scanner sc = new Scanner(System.in);
        while (sc.hasNextLine()) {
            String line = sc.nextLine().trim();
            if (line.isEmpty()) {
                continue;
            }
            if (line.startsWith("open ")) {
                String[] p = line.substring(5).split(";", -1);
                Account a = store.open(p[0].trim(), Long.parseLong(p[1].trim()), p[2].trim());
                System.out.println("opened " + a.getAccNo() + " " + a.getOwner());
            } else if (line.startsWith("close ")) {
                System.out.println("closed: " + store.close(Integer.parseInt(line.substring(6).trim())));
            } else {
                for (Account a : store.all()) {
                    System.out.println("  " + a.getAccNo() + " " + a.getOwner() + " " + a.getBalance() + " [" + a.getNote() + "]");
                }
            }
        }
        System.out.println("FILE");
        if (file.exists()) {
            for (String s : Files.readAllLines(file.toPath(), StandardCharsets.UTF_8)) {
                System.out.println(s);
            }
        }
        System.out.println("tmp left behind: " + new File("accounts.tmp").exists());
    }
}
`,
    'FileAccountStore.java': j`
import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.TreeMap;

public class FileAccountStore {
    private final Path file;
    private final TreeMap<Integer, Account> accounts = new TreeMap<Integer, Account>();
    private int skipped;

    public FileAccountStore(File file) throws IOException {
        this.file = file.toPath();
        load();
    }

    public int getSkipped() {
        return skipped;
    }

    public List<Account> all() {
        return new ArrayList<Account>(accounts.values());
    }

    public Account open(String owner, long balance, String note) throws IOException {
        //>> return new Account(1001, owner, balance, note); // TODO: next number, clean text, keep, save
        int no = accounts.isEmpty() ? 1001 : accounts.lastKey() + 1;
        Account a = new Account(no, clean(owner), balance, clean(note));
        accounts.put(no, a);
        save();
        return a;
        //<<
    }

    public boolean close(int accNo) throws IOException {
        //>> return false; // TODO
        if (accounts.remove(accNo) == null) {
            return false;
        }
        save();
        return true;
        //<<
    }

    private void load() throws IOException {
        //>> // TODO: nothing to do when the file does not exist; count the broken lines
        if (!Files.exists(file)) {
            return;
        }
        try (BufferedReader r = Files.newBufferedReader(file, StandardCharsets.UTF_8)) {
            String line;
            while ((line = r.readLine()) != null) {
                String[] f = line.split("\\|", -1);
                try {
                    if (f.length != 4) {
                        throw new NumberFormatException("4 fields expected");
                    }
                    int no = Integer.parseInt(f[0]);
                    accounts.put(no, new Account(no, f[1], Long.parseLong(f[2]), f[3]));
                } catch (NumberFormatException e) {
                    skipped++;
                }
            }
        }
        //<<
    }
    //>>

    private static String clean(String text) {
        return text.replace("|", "/");
    }
    //<<

    private void save() throws IOException {
        //>> // TODO: write accounts.tmp, then move it over accounts.txt
        Path tmp = file.resolveSibling("accounts.tmp");
        try (BufferedWriter w = Files.newBufferedWriter(tmp, StandardCharsets.UTF_8)) {
            for (Account a : accounts.values()) {
                w.write(a.getAccNo() + "|" + a.getOwner() + "|" + a.getBalance() + "|" + a.getNote());
                w.newLine();
            }
        }
        Files.move(tmp, file, StandardCopyOption.REPLACE_EXISTING);
        //<<
    }
}
`,
  },
  ca: [
    { ten: { en: 'two runs: the numbers continue, a closed number in the middle is not reused', vi: 'hai lần chạy: số tài khoản tiếp tục, số đã đóng ở giữa không dùng lại' }, phien: ['open An;1000000;vip\nopen Binh;0;\nopen Hoa;500;a|b\nclose 1002\nlist\n', 'list\nopen Lan;70;\nclose 1002\nlist\n'] },
    { ten: { en: 'a file with damaged lines', vi: 'tệp có vài dòng hỏng' }, phien: ['list\nopen Vy;5;new\n', 'list\n'], tepCa: { 'accounts.txt': '1001|An|100|\n1002|Binh|abc|x\n1003|Hoa\n1007|Minh|25|student\n' } },
    { ten: { en: 'close every account, then open again', vi: 'đóng hết tài khoản rồi mở lại' }, phien: ['open A;1;\nclose 1001\nclose 1001\nlist\n', 'open B|C;2;x|y|z\nlist\n'], an: true },
  ],
  sai: [
    { ten: 'split bỏ trường rỗng cuối', thay: [['FileAccountStore.java', 'line.split("\\\\|", -1)', 'line.split("\\\\|")']] },
    { ten: 'số kế tiếp = số lượng + 1001', thay: [['FileAccountStore.java', 'accounts.isEmpty() ? 1001 : accounts.lastKey() + 1', '1001 + accounts.size()']] },
    { ten: 'close không lưu', thay: [['FileAccountStore.java', 'return false;\n        }\n        save();', 'return false;\n        }']] },
    { ten: 'chép tệp tạm mà không xoá', thay: [['FileAccountStore.java', 'Files.move(tmp, file, StandardCopyOption.REPLACE_EXISTING);', 'Files.copy(tmp, file, StandardCopyOption.REPLACE_EXISTING);\n        if (file == null) Files.move(tmp, file);']] },
  ],
  dung: [
    { ten: "bảng mã viết bằng chuỗi \"UTF-8\"", thay: [["FileAccountStore.java", "import java.nio.charset.StandardCharsets;", "import java.nio.charset.Charset;"], ["FileAccountStore.java", "StandardCharsets.UTF_8", "Charset.forName(\"UTF-8\")"], ["FileAccountStore.java", "StandardCharsets.UTF_8", "Charset.forName(\"UTF-8\")"]] },
  ],
  goiY: [
    { en: 'line.split("\\\\|", -1): the | must be escaped in a regular expression, and -1 keeps an empty last field, which is exactly the case of an empty note.', vi: 'line.split("\\\\|", -1): dấu | phải thoát trong biểu thức chính quy, và -1 giữ lại trường cuối rỗng, đúng trường hợp ghi chú trống.' },
    { en: 'Files.move(tmp, file, StandardCopyOption.REPLACE_EXISTING) must come after the writer is closed, so after the try-with-resources block, not inside it.', vi: 'Files.move(tmp, file, StandardCopyOption.REPLACE_EXISTING) phải chạy sau khi writer đã đóng, tức sau khối try-with-resources chứ không nằm trong nó.' },
  ],
  loiHayGap: [
    { en: 'Next number = size + 1001: after closing one account two customers get the same number.', vi: 'Số kế tiếp = số lượng + 1001: đóng một tài khoản xong là hai khách trùng số.' },
    { en: 'Opening accounts.txt for writing and then looping: the old content is gone at the first line, a crash now loses everybody.', vi: 'Mở accounts.txt để ghi rồi mới lặp: nội dung cũ mất ngay từ dòng đầu, sập lúc này là mất hết khách.' },
    { en: 'An empty catch for a damaged line without counting it: the customer disappears and nobody is told.', vi: 'catch rỗng cho dòng hỏng mà không đếm: khách biến mất và không ai được báo.' },
  ],
  giaiThich: { en: '<p>The file is the only memory between two runs, so everything needed later must be derived from it: the next number is the maximum plus one, not a static counter. (Closing the LAST account does free its number here; a real bank stores the counter as well.) Writing a complete new file and then renaming it means that at every moment <code>accounts.txt</code> is either the old version or the new one, never half of it.</p>', vi: '<p>Tệp là trí nhớ duy nhất giữa hai lần chạy, nên mọi thứ cần về sau phải suy ra từ nó: số kế tiếp là số lớn nhất cộng một, không phải bộ đếm static. (Ở đây đóng tài khoản CUỐI thì số của nó được dùng lại; ngân hàng thật lưu luôn cả bộ đếm.) Ghi trọn một tệp mới rồi đổi tên nghĩa là ở mọi thời điểm <code>accounts.txt</code> hoặc là bản cũ, hoặc là bản mới, không bao giờ là một nửa.</p>' },
});

export default moDun({
  slug: 'pro192-banking',
  ten: '15.2 Case study: the school’s Banking project',
  de: [de1, de2, de3, de4, de5],
});
