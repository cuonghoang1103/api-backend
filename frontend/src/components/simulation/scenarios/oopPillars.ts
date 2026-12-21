/**
 * OOP · PRO192 / CSD201 — bốn tính chất, nhìn từ bộ nhớ.
 *
 * Bốn tính chất OOP thường được dạy như bốn định nghĩa cần học thuộc, và chính
 * vì thế mà khó nhớ. Kịch bản này dựng chúng theo thứ tự chúng THẬT SỰ phụ
 * thuộc vào nhau, và cho thấy từng cái xảy ra ở đâu trong bộ nhớ:
 *
 *   Đóng gói (encapsulation) — dữ liệu và hàm thao tác lên nó nằm chung một
 *       chỗ, và bên ngoài chỉ chạm được qua cửa đã mở sẵn. Đây là nền của ba
 *       cái còn lại: có ranh giới rõ thì mới nói tới chuyện thay ruột được.
 *   Trừu tượng (abstraction) — người dùng lớp chỉ thấy "làm được gì", không
 *       thấy "làm bằng cách nào".
 *   Kế thừa (inheritance) — lớp con dùng lại phần chung, chỉ khai thêm phần
 *       riêng.
 *   Đa hình (polymorphism) — cùng MỘT dòng gọi hàm, chạy ra nhiều thân hàm
 *       khác nhau tuỳ đối tượng thật đang nằm ở đó.
 *
 * Đa hình là cái khó hình dung nhất qua chữ, nên nhánh thứ hai dành hẳn cho
 * nó: theo dõi một dòng `a.speak()` duy nhất trong vòng lặp, và xem con trỏ
 * nhảy vào ba thân hàm khác nhau qua bảng phương thức ảo.
 *
 * Rà soát 21/12/2026: bỏ các khẳng định tuyệt đối ("luôn đi cặp", "không có
 * nguy cơ", "ba cái sau đứng trên cái đầu"); bước BigDecimal nói rõ giữ chữ ký
 * double thì KHÔNG hết sai số, new BigDecimal(0.1) ≠ 0.1, cần scale/RoundingMode
 * (Javadoc BigDecimal SE 17); phân biệt override (chạy) với overload (biên
 * dịch) theo Oracle tutorial "Polymorphism"; vtable ghi là mô hình minh hoạ.
 */

import { Boxes } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

/* ── Mã nguồn ────────────────────────────────────────────────── */

const ENCAP_CODE = [
  'class BankAccount {',
  '  private double balance;      // ẩn khỏi bên ngoài',
  '',
  '  public void deposit(double x) {',
  '    if (x <= 0) throw new Error();   // luật nằm ở đây',
  '    balance += x;',
  '  }',
  '  public double getBalance() { return balance; }',
  '}',
  '',
  'acc.balance = -999;   // ❌ trình biên dịch chặn',
  'acc.deposit(-999);    // ❌ luật trong lớp chặn',
];

const POLY_CODE = [
  'abstract class Animal {',
  '  abstract String speak();     // không có thân hàm',
  '}',
  'class Dog extends Animal  { String speak(){ return "Gâu"; } }',
  'class Cat extends Animal  { String speak(){ return "Meo"; } }',
  'class Bird extends Animal { String speak(){ return "Chiếp"; } }',
  'List<Animal> list = List.of(new Dog(), new Cat(), new Bird());',
  'for (Animal a : list) {',
  '  System.out.println(a.speak()); // Gâu, Meo, Chiếp',
  '}',
];

/* ── Bố cục ──────────────────────────────────────────────────── */

const panels = (opts: ScenarioOptions): PanelSpec[] => [
  {
    id: 'code',
    kind: 'code',
    title:
      opts.view === 'poly'
        ? { vi: 'Một dòng gọi, ba thân hàm', en: 'One call site, three bodies' }
        : { vi: 'Đóng gói: dữ liệu và luật đi cùng nhau', en: 'Encapsulation: data and rules together' },
    file: opts.view === 'poly' ? 'Animal.java' : 'BankAccount.java',
    x: 0,
    y: 0,
    w: 486,
    h: 300,
    lines: opts.view === 'poly' ? POLY_CODE : ENCAP_CODE,
  },
  {
    id: 'tree',
    kind: 'tree',
    title:
      opts.view === 'poly'
        ? { vi: 'Cây kế thừa', en: 'The inheritance tree' }
        : { vi: 'Bên trong lớp', en: 'Inside the class' },
    hint:
      opts.view === 'poly'
        ? { vi: 'lớp con chỉ khai phần KHÁC', en: 'a subclass declares only what DIFFERS' }
        : { vi: 'private = không ai ngoài lớp chạm được', en: 'private = untouchable from outside' },
    x: 0,
    y: 312,
    w: 486,
    h: 248,
    accent: '#f472b6',
  },
  {
    id: 'mem',
    kind: 'lanes',
    title: { vi: 'Đối tượng trong bộ nhớ', en: 'Objects in memory' },
    hint: { vi: 'mỗi đối tượng mang theo kiểu THẬT của nó', en: 'each object carries its real type' },
    x: 498,
    y: 0,
    w: 502,
    h: 316,
    accent: '#38bdf8',
    layout: 'rows',
    lanes: [
      { id: 'obj', label: 'đối tượng', sub: { vi: 'nằm trong heap', en: 'on the heap' }, accent: '#38bdf8' },
      { id: 'vtable', label: 'bảng hàm', sub: { vi: 'trỏ tới thân hàm thật', en: 'points at the real body' }, accent: '#a78bfa' },
      { id: 'call', label: 'đang gọi', sub: { vi: 'thân hàm được chạy', en: 'the body that runs' }, accent: '#34d399' },
    ],
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Kết quả chạy', en: 'Program output' },
    file: 'java',
    x: 498,
    y: 328,
    w: 502,
    h: 232,
    accent: '#34d399',
    maxLines: 6,
  },
];

/* ── Tiện ích ────────────────────────────────────────────────── */

type Tone = 'ok' | 'warn' | 'err' | 'muted' | 'info' | 'active';

const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const out = (label: string, tone: Tone = 'muted'): PanelOp => ({ p: 'out', op: 'push', item: { label, tone } });

const node = (id: string, label: string, depth: number, sub: string, badge: string, tone: Tone = 'muted'): PanelOp => ({
  p: 'tree',
  op: 'push',
  item: { id, label, depth, sub, badge, tone },
});

const mark = (id: string, tone: Tone, badge?: string, sub?: string): PanelOp => ({ p: 'tree', op: 'tone', key: id, tone, badge, sub });

/** Đặt giá trị mới cho một làn bộ nhớ (xoá cũ trước để không chồng chất). */
const set = (lane: string, label: string, sub: string, tone: Tone = 'info'): PanelOp[] => [
  { p: 'mem', op: 'clear', lane },
  { p: 'mem', op: 'push', lane, item: { label, sub, tone } },
];

const add = (lane: string, id: string, label: string, sub: string, tone: Tone = 'info'): PanelOp => ({
  p: 'mem',
  op: 'push',
  lane,
  item: { id, label, sub, tone },
});

type Push = (
  id: string,
  title: I18nText,
  detail: I18nText,
  duration: number,
  ops: PanelOp[],
  extra?: Partial<SimStep>
) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (id, title, detail, duration, ops, extra = {}) => {
    steps.push({ id, title, detail, kind: 'INTERNAL', duration, ops, ...extra });
  };
  return { steps, push };
}

/* ────────────────────────────────────────────────────────────
   A — ĐÓNG GÓI VÀ TRỪU TƯỢNG
   ──────────────────────────────────────────────────────────── */

function buildEncap(): SimStep[] {
  const { steps, push } = collector();

  push(
    'without',
    { vi: 'Nếu không đóng gói: ai cũng sửa được số dư', en: 'Without encapsulation: anyone can edit the balance' },
    {
      vi: 'Từ vựng: CLASS (lớp) là bản thiết kế; OBJECT (đối tượng) là một thứ cụ thể tạo từ lớp (`acc = new BankAccount()`); FIELD (trường) là dữ liệu đối tượng giữ, ở đây `balance`. Giả sử `balance` để `public` (ai cũng truy cập được). Bất kỳ dòng mã nào trong dự án cũng gán thẳng được `acc.balance = -999`. Khi số dư sai, bạn phải đi tìm trong toàn bộ mã nguồn xem chỗ nào đã sửa nó — và số chỗ đó tăng theo thời gian.',
      en: 'Vocabulary: a CLASS is a blueprint; an OBJECT is a concrete thing made from it (`acc = new BankAccount()`); a FIELD is data the object holds, here `balance`. Suppose `balance` is `public` (accessible to anyone). Any line in the project can assign `acc.balance = -999` directly. When the balance is wrong you must search the whole codebase for what changed it — and that set of places only grows.',
    },
    2800,
    [
      lines([11]),
      node('n0', 'BankAccount', 0, 'nếu balance là public', 'nguy hiểm', 'err'),
      ...set('obj', 'balance = -999', 'bị gán từ bên ngoài', 'err'),
      out('acc.balance = -999   → số dư âm, không ai chặn', 'err'),
    ],
    { sfx: 'buzz' }
  );

  push(
    'private',
    { vi: 'private — đóng cửa, chỉ chừa lối đi đã định', en: 'private — close the door, leave only the intended path' },
    {
      vi: 'Đánh dấu `balance` là `private` thì trình biên dịch từ chối mọi truy cập từ NGOÀI lớp: mã sai không biên dịch được. Lưu ý: `private` không chặn các phương thức khác BÊN TRONG chính lớp này sửa `balance`, và reflection vẫn có thể vượt qua trong một số cấu hình. Số chỗ có thể sửa `balance` giảm từ “cả dự án” xuống “các phương thức trong một file”.',
      en: 'Marking `balance` `private` makes the compiler reject any access from OUTSIDE the class: wrong code will not compile. Note: `private` does not stop other methods INSIDE the same class from changing `balance`, and reflection can still bypass it in some configurations. The places that can modify `balance` shrink from “the whole project” to “the methods in one file”.',
    },
    3000,
    [
      lines([2]),
      mark('n0', 'ok', 'balance private'),
      ...set('obj', 'balance = 0', 'chỉ lớp này chạm được', 'ok'),
      out('acc.balance = -999   → LỖI BIÊN DỊCH', 'ok'),
    ],
    {
      sfx: 'lock',
      teachingNote: {
        vi: 'Nhấn: private không phải để giấu bí mật, mà để THU HẸP số chỗ có thể gây lỗi.',
        en: 'Stress: private is not about secrecy, it is about SHRINKING the set of places that can break things.',
      },
    }
  );

  push(
    'rule',
    { vi: 'Luật nghiệp vụ chuyển vào trong lớp', en: 'Business rules move inside the class' },
    {
      vi: 'API = tập phương thức `public` mà bên ngoài được gọi (ở đây `deposit` và `getBalance`). Bên ngoài muốn nạp tiền thì phải qua `deposit`, nơi có kiểm tra: số tiền nạp phải dương, sai thì ném EXCEPTION (ngoại lệ — báo lỗi và dừng thao tác). Trước: `balance = 100`. `deposit(-999)` ⇒ ngoại lệ, `balance` vẫn 100. `deposit(50)` ⇒ 150. Bất biến “số dư không âm” chỉ được giữ TRONG GIẢ ĐỊNH của ví dụ: mọi phương thức trong lớp đều tôn trọng nó (một phương thức `withdraw` viết ẩu trong cùng lớp vẫn phá được) và số dư ban đầu không âm.',
      en: 'The API is the set of `public` methods outsiders may call (`deposit` and `getBalance`). To add money from outside you must go through `deposit`, which checks the amount is positive and otherwise throws an EXCEPTION (signals an error and aborts the operation). Before: `balance = 100`. `deposit(-999)` ⇒ exception, `balance` stays 100. `deposit(50)` ⇒ 150. The invariant “balance is never negative” holds only UNDER the example’s assumptions: every method in the class respects it (a careless `withdraw` in the same class could still break it) and the starting balance is non-negative.',
    },
    3000,
    [
      lines([4, 5, 6, 7]),
      node('n1', 'deposit(x)', 1, 'kiểm tra x > 0 rồi mới cộng', 'cửa vào', 'ok'),
      out('acc.deposit(-999)  → Error: số tiền phải dương', 'ok'),
      out('acc.deposit(500)   → balance = 500', 'ok'),
    ],
    { sfx: 'success' }
  );

  push(
    'abstract',
    { vi: 'Trừu tượng — người dùng chỉ cần biết LÀM ĐƯỢC GÌ', en: 'Abstraction — the caller only needs to know WHAT it can do' },
    {
      vi: 'Người gọi dùng `deposit` và `getBalance` mà không cần biết số dư lưu bằng `double`, `BigDecimal` hay một hàng trong CSDL. Đó là TRỪU TƯỢNG: mặt ngoài nói LÀM ĐƯỢC GÌ, giấu CÁCH LÀM. Hai khái niệm khác nhau và có thể đứng riêng: một `interface` là trừu tượng mà chưa đóng gói dữ liệu nào; một lớp toàn trường `public` vẫn có thể là một trừu tượng (kém). Ở ví dụ này chúng bổ trợ nhau: đóng gói (`private`) bảo vệ dữ liệu, trừu tượng chọn những thao tác nào lộ ra.',
      en: 'Callers use `deposit` and `getBalance` without knowing whether the balance is a `double`, a `BigDecimal` or a database row. That is ABSTRACTION: the outside says WHAT it can do and hides HOW. The two concepts differ and can stand alone: an `interface` is an abstraction that encapsulates no data; a class of all-`public` fields can still be a (poor) abstraction. In this example they complement each other: encapsulation (`private`) protects the data, abstraction chooses which operations are exposed.',
    },
    3100,
    [
      lines([4, 8]),
      node('n2', 'mặt ngoài', 1, 'deposit · getBalance', 'thấy được', 'info'),
      node('n3', 'ruột', 1, 'kiểu dữ liệu · cách lưu', 'ẩn', 'muted'),
      ...set('obj', 'balance: double', 'có thể đổi sang BigDecimal', 'muted'),
    ],
    { sfx: 'blip' }
  );

  push(
    'swap',
    { vi: 'Và đây là phần thưởng: thay ruột mà không ai biết', en: 'And here is the payoff: replace the interior, nobody notices' },
    {
      vi: 'Có thể đổi phần RUỘT sang `BigDecimal` mà giữ nguyên chữ ký `deposit(double)` / `getBalance(): double`, nên mã gọi không phải sửa. NHƯNG điều đó KHÔNG tự loại sai số: giá trị vào vẫn là `double`. Chuyển đổi phải đúng cách — `new BigDecimal(0.1)` cho ra 0.1000000000000000055511…, nên dùng `BigDecimal.valueOf(x)` hoặc constructor từ chuỗi — và phải chọn scale + `RoundingMode` (phép `divide` không chỉ định có thể ném `ArithmeticException`). Muốn hết hẳn sai số nhị phân thì phải đổi HỢP ĐỒNG sang `deposit(BigDecimal)`, và khi đó mã gọi PHẢI sửa. Bài học thật: đóng gói cho phép thay ruột trong phạm vi hợp đồng cũ; đổi hợp đồng thì người gọi vẫn bị ảnh hưởng. (Nguồn: Javadoc BigDecimal, Java SE 17.)',
      en: 'You can switch the INTERIOR to `BigDecimal` while keeping `deposit(double)` / `getBalance(): double`, so callers need no change. BUT that does NOT remove rounding error by itself: the incoming value is still a `double`. Convert correctly — `new BigDecimal(0.1)` yields 0.1000000000000000055511…, so use `BigDecimal.valueOf(x)` or the String constructor — and choose a scale + `RoundingMode` (an unqualified `divide` can throw `ArithmeticException`). Eliminating binary error fully means changing the CONTRACT to `deposit(BigDecimal)`, and then callers MUST change. The real lesson: encapsulation lets you replace the interior within the old contract; changing the contract still affects callers. (Source: BigDecimal Javadoc, Java SE 17.)',
    },
    3100,
    [
      mark('n3', 'ok', 'đổi tự do'),
      ...set('obj', 'balance: BigDecimal', 'đã đổi · 0 dòng gọi phải sửa', 'ok'),
      out('đổi kiểu lưu · mã gọi không đổi một dòng', 'ok'),
    ],
    { sfx: 'success' }
  );

  return steps;
}

/* ────────────────────────────────────────────────────────────
   B — KẾ THỪA VÀ ĐA HÌNH
   ──────────────────────────────────────────────────────────── */

function buildPoly(): SimStep[] {
  const { steps, push } = collector();

  push(
    'tree',
    { vi: 'Kế thừa — lớp con chỉ khai phần KHÁC', en: 'Inheritance — a subclass declares only what DIFFERS' },
    {
      vi: 'KẾ THỪA (`extends`): lớp con nhận lại phần chung của lớp cha. `Animal` là lớp cha; `Dog`, `Cat`, `Bird` mỗi lớp OVERRIDE (ghi đè — viết lại thân của phương thức cùng chữ ký) `speak()`. `Animal.speak()` là `abstract`: không có thân hàm, lớp con cụ thể buộc phải viết; và không thể `new Animal()`. Dòng `List<Animal> list = List.of(new Dog(), new Cat(), new Bird())` tạo ba đối tượng thật, cất vào danh sách có KIỂU KHAI BÁO là Animal.',
      en: 'INHERITANCE (`extends`): a subclass receives the parent’s common part. `Animal` is the parent; `Dog`, `Cat` and `Bird` each OVERRIDE (re-implement a method with the same signature) `speak()`. `Animal.speak()` is `abstract`: no body, every concrete subclass must write one, and `new Animal()` is impossible. The line `List<Animal> list = List.of(new Dog(), new Cat(), new Bird())` creates three real objects stored in a list whose DECLARED TYPE is Animal.',
    },
    2900,
    [
      lines([1, 2, 3]),
      node('a0', 'Animal', 0, 'abstract speak()', 'không có thân hàm', 'info'),
      node('a1', 'Dog', 1, 'speak() → "Gâu"', '', 'ok'),
      node('a2', 'Cat', 1, 'speak() → "Meo"', '', 'ok'),
      node('a3', 'Bird', 1, 'speak() → "Chiếp"', '', 'ok'),
      out('3 lớp con · mỗi lớp 1 dòng khác nhau', 'muted'),
    ],
    { sfx: 'click' }
  );

  push(
    'objects',
    { vi: 'Ba đối tượng nằm trong heap, mỗi cái mang kiểu THẬT', en: 'Three objects on the heap, each carrying its REAL type' },
    {
      vi: 'Biến `a` có kiểu khai báo `Animal` — trình biên dịch chỉ cho gọi những gì Animal có. Nhưng mỗi phần tử là một THAM CHIẾU trỏ tới đối tượng thật (Dog, Cat, Bird). Mỗi đối tượng biết LỚP THẬT của nó; JVM dựa vào đó để chọn thân hàm. Hình “con trỏ tới bảng phương thức” (vtable) là MÔ HÌNH minh hoạ phổ biến (HotSpot làm gần như vậy), không phải bố trí bắt buộc của mọi JVM — JIT còn có thể gọi thẳng hoặc inline khi chắc chắn kiểu.',
      en: 'Variable `a` has declared type `Animal` — the compiler only allows calls Animal has. But each element is a REFERENCE to a real object (Dog, Cat, Bird). Each object knows its REAL class, and the JVM uses that to pick the method body. The “pointer to a method table” (vtable) picture is a common illustrative MODEL (HotSpot does roughly this), not a layout every JVM must use — the JIT may also call directly or inline when it is sure of the type.',
    },
    3000,
    [
      lines([7, 8]),
      add('obj', 'o1', 'Dog', 'kiểu thật: Dog', 'ok'),
      add('obj', 'o2', 'Cat', 'kiểu thật: Cat', 'ok'),
      add('obj', 'o3', 'Bird', 'kiểu thật: Bird', 'ok'),
      add('vtable', 'v1', 'Dog.speak', '', 'muted'),
      add('vtable', 'v2', 'Cat.speak', '', 'muted'),
      add('vtable', 'v3', 'Bird.speak', '', 'muted'),
      out('List<Animal> nhưng ruột là Dog, Cat, Bird', 'info'),
    ],
    { sfx: 'blip' }
  );

  push(
    'call1',
    { vi: 'Vòng lặp thứ nhất: a.speak() → thân hàm của Dog', en: 'First iteration: a.speak() → Dog’s body' },
    {
      vi: 'Lúc BIÊN DỊCH, `a.speak()` chỉ được kiểm là Animal có `speak()`. Lúc CHẠY, JVM xem đối tượng thật đang nằm ở `a` là Dog nên chạy `Dog.speak` ⇒ in “Gâu”. Đó là dispatch động của phương thức instance (override). Khác với OVERLOAD (nhiều phương thức cùng tên khác tham số) — overload được chọn lúc biên dịch theo kiểu khai báo của đối số.',
      en: 'At COMPILE time, `a.speak()` is only checked to exist on Animal. At RUN time the JVM sees the real object in `a` is a Dog and runs `Dog.speak` ⇒ prints “Woof”. That is dynamic dispatch of instance methods (overriding). Unlike OVERLOADING (same name, different parameters) — an overload is chosen at compile time from the declared argument types.',
    },
    3000,
    [
      lines([9]),
      { p: 'mem', op: 'tone', key: 'o1', tone: 'active' },
      { p: 'mem', op: 'tone', key: 'v1', tone: 'active' },
      ...set('call', 'Dog.speak()', 'trả về "Gâu"', 'ok'),
      out('Gâu', 'ok'),
    ],
    {
      sfx: 'ping',
      teachingNote: {
        vi: 'Đây là điểm chốt: MỘT dòng mã, nhưng thân hàm được chọn lúc chạy theo kiểu thật.',
        en: 'The key point: ONE line of code, but the body is chosen at run time from the real type.',
      },
    }
  );

  push(
    'call2',
    { vi: 'Vòng lặp thứ hai: vẫn dòng đó, giờ vào Cat', en: 'Second iteration: same line, now into Cat' },
    {
      vi: 'Không có `if`, không có `switch`, không có bảng tra nào do bạn viết. Cùng một dòng mã, cùng một địa chỉ lệnh, nhưng đối tượng đổi thì đích nhảy đổi theo. Đây chính là thứ mà "đa hình" muốn nói: một dạng gọi, nhiều dạng thi hành.',
      en: 'No `if`, no `switch`, no lookup table you wrote. The same line, the same instruction address, but a different object means a different jump target. This is precisely what "polymorphism" means: one form of call, many forms of execution.',
    },
    2900,
    [
      { p: 'mem', op: 'tone', key: 'o1', tone: 'muted' },
      { p: 'mem', op: 'tone', key: 'v1', tone: 'muted' },
      { p: 'mem', op: 'tone', key: 'o2', tone: 'active' },
      { p: 'mem', op: 'tone', key: 'v2', tone: 'active' },
      ...set('call', 'Cat.speak()', 'trả về "Meo"', 'ok'),
      out('Meo', 'ok'),
    ],
    { sfx: 'ping' }
  );

  push(
    'call3',
    { vi: 'Vòng lặp thứ ba: Bird', en: 'Third iteration: Bird' },
    {
      vi: 'Ba kết quả từ một dòng in: “Gâu”, “Meo”, “Chiếp”. Không dùng đa hình thì MỘT phương án là chuỗi `if (a instanceof Dog) … else if (a instanceof Cat) …` (hoặc `switch` theo kiểu với pattern matching ở Java 21); khi đó thêm loài mới phải tìm và sửa những chỗ ấy. Có những bài toán mà `switch` trên kiểu kín (sealed) lại là lựa chọn tốt — đa hình không phải câu trả lời duy nhất.',
      en: 'Three results from one print line: “Woof”, “Meow”, “Tweet”. Without polymorphism ONE option is a chain `if (a instanceof Dog) … else if (a instanceof Cat) …` (or a type `switch` with pattern matching in Java 21); then adding a species means finding and editing those places. For some problems a `switch` over a closed (sealed) hierarchy is a good choice — polymorphism is not the only answer.',
    },
    2900,
    [
      { p: 'mem', op: 'tone', key: 'o2', tone: 'muted' },
      { p: 'mem', op: 'tone', key: 'v2', tone: 'muted' },
      { p: 'mem', op: 'tone', key: 'o3', tone: 'active' },
      { p: 'mem', op: 'tone', key: 'v3', tone: 'active' },
      ...set('call', 'Bird.speak()', 'trả về "Chiếp"', 'ok'),
      out('Chiếp', 'ok'),
    ],
    { sfx: 'ping' }
  );

  push(
    'extend',
    { vi: 'Thêm loài thứ tư mà không sửa vòng lặp', en: 'Add a fourth species without touching the loop' },
    {
      vi: 'Viết `class Fish extends Animal { String speak(){ return "…"; } }`, thêm `new Fish()` vào danh sách — vòng lặp không đổi một ký tự và in thêm dòng thứ tư. Điều kiện: Fish phải tôn trọng HỢP ĐỒNG của Animal (ví dụ `speak()` trả chuỗi, không ném lỗi bất ngờ). Đa hình GIẢM số chỗ phải sửa, nhưng không loại hết rủi ro — vẫn cần kiểm thử cho Fish và cho những chỗ dùng Animal.',
      en: 'Write `class Fish extends Animal { String speak(){ return "…"; } }`, add `new Fish()` to the list — the loop does not change a character and prints a fourth line. Condition: Fish must honour Animal’s CONTRACT (e.g. `speak()` returns a string, throws nothing unexpected). Polymorphism REDUCES the places to edit, but does not remove all risk — you still need tests for Fish and for the code that uses Animal.',
    },
    3100,
    [
      node('a4', 'Fish', 1, 'speak() → "..."', 'thêm mới', 'info'),
      add('obj', 'o4', 'Fish', 'kiểu thật: Fish', 'info'),
      out('thêm Fish · vòng lặp sửa 0 dòng', 'ok'),
    ],
    { sfx: 'success' }
  );

  push(
    'recap',
    { vi: 'Bốn tính chất — bốn khái niệm riêng, ghép lại để dạy', en: 'Four pillars — four separate ideas, combined for teaching' },
    {
      vi: 'Định nghĩa ngắn từng tính chất: ĐÓNG GÓI — giấu dữ liệu, chỉ cho chạm qua phương thức. TRỪU TƯỢNG — lộ ra “làm được gì”, giấu “làm thế nào”. KẾ THỪA — lớp con dùng lại và mở rộng lớp cha. ĐA HÌNH — một lời gọi, thân hàm chọn theo đối tượng thật. Bốn khái niệm ĐỘC LẬP; việc ghép thành hai nhánh và xếp theo thứ tự này chỉ là cách tổ chức bài học, không phải các cặp bắt buộc hay quan hệ phụ thuộc chặt (ví dụ đa hình còn có qua `interface`, không cần kế thừa lớp).',
      en: 'Short definitions: ENCAPSULATION — hide data, allow access only through methods. ABSTRACTION — expose “what it can do”, hide “how”. INHERITANCE — a subclass reuses and extends a parent. POLYMORPHISM — one call, body chosen by the real object. The four are INDEPENDENT concepts; pairing them into two branches in this order is only a teaching arrangement, not mandatory pairs or strict dependencies (polymorphism also works through an `interface`, without class inheritance).',
    },
    3100,
    [lines([])],
    { sfx: 'lock' }
  );

  return steps;
}

/* ── Kịch bản ────────────────────────────────────────────────── */

export const oopPillarsScenario: Scenario = {
  id: 'oop-pillars',
  name: { vi: 'Bốn tính chất OOP — nhìn từ bộ nhớ', en: 'The four OOP pillars — seen from memory' },
  tagline: {
    vi: 'Cùng MỘT dòng `a.speak()` trong vòng lặp lại chạy ra ba thân hàm khác nhau — không `if`, không `switch`. Bí mật nằm ở con trỏ bảng phương thức mà mỗi đối tượng mang theo.',
    en: 'The same single line `a.speak()` in a loop runs three different bodies — no `if`, no `switch`. The secret is the method-table pointer each object carries.',
  },
  icon: Boxes,
  accent: '#f472b6',
  group: 'oop',
  keywords: ['oop', 'huong doi tuong', 'dong goi', 'encapsulation', 'truu tuong', 'abstraction', 'ke thua', 'inheritance', 'da hinh', 'polymorphism', 'override', 'bigdecimal'],
  lesson: {
    course: 'object-oriented-programming',
    subject: 'PRO192',
    code: '4.2',
    slug: 'pro192-4-2-da-hinh',
    title: { vi: 'Đa hình', en: 'Polymorphism' },
  },
  nodes: [],
  edges: [],
  panels,
  options: [
    {
      id: 'view',
      label: { vi: 'Cặp tính chất', en: 'Which pair' },
      defaultValue: 'encap',
      choices: [
        {
          value: 'encap',
          label: 'Đóng gói & trừu tượng',
          fullLabel: 'private, và vì sao thay ruột được',
          color: '#f472b6',
          hint: { vi: 'private, API, đổi ruột trong hợp đồng cũ', en: 'private, API, swapping the interior within the contract' },
        },
        {
          value: 'poly',
          label: 'Kế thừa & đa hình',
          fullLabel: 'Một dòng gọi, ba thân hàm',
          color: '#34d399',
          hint: { vi: 'thân hàm chọn lúc CHẠY', en: 'the body is chosen at RUN time' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.view === 'poly' ? buildPoly() : buildEncap()),
};
