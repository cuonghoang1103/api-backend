/** PRF192 · phần đọc viết tay cho bài 5.1, 5.2, 5.3 và Workshop 2 (27/12/2026). */
import { bai, R } from './_c.mjs';

export const b51 = bai((x, t) => ({
  mt: x.mt(
    ['split a task into parts that each do one thing', 'chia một việc thành các phần, mỗi phần làm đúng một việc'],
    ['tell a good function from a function that does too much', 'phân biệt một hàm tốt với một hàm ôm quá nhiều việc'],
    ['draw a structure chart: who calls whom', 'vẽ sơ đồ cấu trúc: hàm nào gọi hàm nào'],
    ['turn a long `main` into short functions without changing the result', 'tách một `main` dài thành các hàm ngắn mà kết quả không đổi'],
  ),
  than: `
${x.h('Start with the verbs', 'Bắt đầu từ các động từ')}
${x.p('A **module** (mô-đun) is a part of a program with one clear job. To find the modules, underline the verbs in the task. "**Read** the marks of a class, **compute** the average, **find** the highest, **print** a report." Four verbs, four functions.', '**Mô-đun** (module) là một phần của chương trình có một việc rõ ràng. Muốn tìm các mô-đun, hãy gạch chân các động từ trong đề. "**Nhập** điểm của lớp, **tính** trung bình, **tìm** điểm cao nhất, **in** báo cáo." Bốn động từ, bốn hàm.')}
${x.tb([['Function', 'Hàm'], ['Needs', 'Cần gì'], ['Gives back', 'Trả về gì']], [
  ['`readMarks`', ['nothing; asks the user', 'không cần gì; hỏi người dùng'], ['the marks and how many there are', 'các điểm và số lượng']],
  ['`average`', ['the marks, how many', 'các điểm, số lượng'], ['one real number', 'một số thực']],
  ['`highest`', ['the marks, how many', 'các điểm, số lượng'], ['one real number', 'một số thực']],
  ['`printReport`', ['the results', 'các kết quả'], ['nothing; writes on the screen', 'không trả gì; chỉ in ra màn hình']],
])}
${x.p('This table is worth writing before any code. The two right columns become the parameters and the return type in lesson 5.2.', 'Bảng này nên viết trước khi gõ mã. Hai cột bên phải sẽ thành tham số và kiểu trả về ở bài 5.2.')}
${x.h('Before and after', 'Trước và sau khi tách')}
${x.p('The first version prints a bill. The same calculation is written twice, for two customers.', 'Bản đầu in hoá đơn. Cùng một phép tính được viết hai lần, cho hai khách.')}
${x.run('51-truoc', R`
#include <stdio.h>

int main(void) {
    int q1 = 3, p1 = 20000;
    int t1 = q1 * p1;
    if (t1 >= 50000) t1 = t1 - 5000;
    printf("Customer 1: %d\n", t1);
    int q2 = 2, p2 = 15000;
    int t2 = q2 * p2;
    if (t2 >= 50000) t2 = t2 - 5000;
    printf("Customer 2: %d\n", t2);
    return 0;
}
`)}
${x.p('The second version puts the calculation in one place and gives it a name.', 'Bản thứ hai gom phép tính vào một chỗ và đặt tên cho nó.')}
${x.run('51-sau', R`
#include <stdio.h>

// one job: compute what to pay ||| một việc: tính số tiền phải trả
int amountToPay(int quantity, int price) {
    int total = quantity * price;
    if (total >= 50000) total = total - 5000;
    return total;
}

// one job: print one line ||| một việc: in một dòng
void printBill(int number, int total) {
    printf("Customer %d: %d\n", number, total);
}

int main(void) {
    printBill(1, amountToPay(3, 20000));
    printBill(2, amountToPay(2, 15000));
    return 0;
}
`)}
${x.p('The output is identical. But when the shop changes the discount, the first version needs two edits (and with 100 customers, 100 edits). The second needs one.', 'Kết quả giống hệt. Nhưng khi cửa hàng đổi mức giảm giá, bản đầu phải sửa hai chỗ (có 100 khách thì sửa 100 chỗ). Bản sau chỉ sửa một chỗ.')}
${x.p('Trace of the first call, step by step:', 'Chạy tay lời gọi đầu tiên, từng bước:')}
${x.tb([['Step', 'Bước'], ['Where', 'Đang ở đâu'], ['What happens', 'Điều xảy ra']], [
  ['1', '`main`', ['`printBill(1, amountToPay(3, 20000))`: the inner call goes first', '`printBill(1, amountToPay(3, 20000))`: lời gọi bên trong chạy trước']],
  ['2', '`amountToPay`', 'total = 3 × 20000 = 60000'],
  ['3', '`amountToPay`', ['60000 ≥ 50000, so total = 55000; return 55000', '60000 ≥ 50000 nên total = 55000; trả về 55000']],
  ['4', '`main`', ['the call is replaced by 55000: `printBill(1, 55000)`', 'lời gọi được thay bằng 55000: `printBill(1, 55000)`']],
  ['5', '`printBill`', ['prints the line, then returns to `main`', 'in dòng chữ, rồi quay về `main`']],
])}
${x.h('Is this function good?', 'Hàm này đã tốt chưa?')}
${x.p('Two words from the slides help. **Cohesion** (độ kết dính): everything inside the function belongs to one job. High is good. **Coupling** (độ phụ thuộc): how much the function depends on other parts. Low is good. Three quick questions:', 'Hai từ trong slide giúp trả lời. **Cohesion** (độ kết dính): mọi thứ trong hàm đều phục vụ một việc. Càng cao càng tốt. **Coupling** (độ phụ thuộc): hàm dính vào các phần khác nhiều hay ít. Càng thấp càng tốt. Ba câu hỏi nhanh:')}
${x.ul(
  ['Can you name it with one verb? `readAndSortAndPrint` is three functions.', 'Có đặt tên được bằng một động từ không? `readAndSortAndPrint` thật ra là ba hàm.'],
  ['Can you test it alone, with values you choose?', 'Có thử riêng nó được không, với những giá trị bạn tự chọn?'],
  ['Does it fit on one screen?', 'Nó có nằm gọn trong một màn hình không?'],
)}
${x.loi()}
${x.p('**A function that computes and also prints.** `average` prints the result instead of returning it. Now you cannot use the average anywhere else, for example to compare two classes. Let one function compute and another print.', '**Một hàm vừa tính vừa in.** `average` in kết quả thay vì trả về. Thế là không dùng được giá trị trung bình ở chỗ khác, ví dụ để so hai lớp. Hãy để một hàm tính, hàm khác in.')}
${x.p('**Splitting too much.** A function for `a + b` used once makes the program longer, not clearer. Split when a piece has a name or is used again.', '**Chia quá nhỏ.** Một hàm chỉ để tính `a + b` và dùng đúng một lần làm chương trình dài hơn chứ không rõ hơn. Hãy tách khi đoạn đó có tên gọi riêng, hoặc được dùng lại.')}
${x.p('**Writing one function inside another.** Standard C does not allow it. Functions stand next to each other in the file.', '**Viết hàm này nằm trong hàm kia.** C chuẩn không cho phép. Các hàm đứng cạnh nhau trong tệp.')}
${x.err('51-trong', R`
#include <stdio.h>

int main(void) {
    int twice(int n) {
        return n * 2;
    }
    printf("%d\n", twice(4));
    return 0;
}
`)}
${x.bt(
  { q: ['Underline the verbs and list the functions: "A library program adds a book, searches by title, lends a book and lists the books that are out."', 'Gạch chân động từ rồi liệt kê các hàm: "Chương trình thư viện thêm sách, tìm theo tên, cho mượn sách và liệt kê các sách đang được mượn."'], s: ['`addBook`, `findByTitle`, `lendBook`, `listLentBooks`. A menu function calls them.', '`addBook`, `findByTitle`, `lendBook`, `listLentBooks`. Một hàm menu gọi tới chúng.'] },
  { q: ['For each function of exercise 1, fill in the table "needs / gives back".', 'Với mỗi hàm ở bài 1, điền bảng "cần gì / trả về gì".'], g: ['What does `findByTitle` give back when there is no such book? A position of −1 is a common answer.', '`findByTitle` trả về gì khi không có sách đó? Hay dùng nhất là vị trí −1.'] },
  { q: ['Change the discount in both versions of the bill program to "10% from 40,000 đ". Count how many lines you touched in each.', 'Đổi mức giảm trong cả hai bản hoá đơn thành "10% từ 40.000 đ". Đếm xem mỗi bản phải sửa bao nhiêu dòng.'] },
  { q: ['Workshop 1 has three parts in one `main`. Write the names of three functions and the new `main`, without the bodies.', 'Workshop 1 có ba phần trong một `main`. Hãy viết tên ba hàm và `main` mới, chưa cần phần thân.'], g: ['`main` should be only three calls and `return 0;`.', '`main` chỉ nên có ba lời gọi và `return 0;`.'] },
)}
${x.may()}
`}));

export const b52 = bai((x, t) => ({
  mt: x.mt(
    ['write a function with parameters and a return value', 'viết hàm có tham số và giá trị trả về'],
    ['explain the difference between a parameter and an argument', 'phân biệt tham số (parameter) và đối số (argument)'],
    ['write a prototype so that `main` can stay at the top', 'viết nguyên mẫu hàm (prototype) để `main` nằm ở đầu tệp'],
    ['trace a call, including the copies it makes', 'chạy tay một lời gọi hàm, kể cả các bản sao nó tạo ra'],
  ),
  than: `
${x.h('Reading the first line of a function', 'Đọc dòng đầu của một hàm')}
${x.tb([['Piece of `double average(int a, int b)`', 'Mảnh trong `double average(int a, int b)`'], ['Meaning', 'Ý nghĩa']], [
  ['`double`', ['**return type** (kiểu trả về): what kind of answer comes back. `void` means no answer', '**kiểu trả về** (return type): câu trả lời thuộc kiểu gì. `void` nghĩa là không trả lời gì']],
  ['`average`', ['the name you call it by', 'tên dùng để gọi']],
  ['`(int a, int b)`', ['**parameters** (tham số): empty boxes that are filled at each call. Each one needs its own type', '**tham số** (parameters): các ô trống, mỗi lần gọi được điền vào. Mỗi tham số phải có kiểu riêng']],
])}
${x.p('In the call `average(7, 8)`, the values 7 and 8 are the **arguments** (đối số). Parameter = the box, argument = what you put in it.', 'Trong lời gọi `average(7, 8)`, hai giá trị 7 và 8 là **đối số** (arguments). Tham số là cái ô, đối số là thứ bạn bỏ vào ô.')}
${x.h('Prototype first, body later', 'Khai báo trước, viết thân sau')}
${x.p('The compiler reads from top to bottom. When it meets a call, it must already know the function. Either write the whole function above `main`, or write a **prototype** (nguyên mẫu): its first line followed by `;`.', 'Trình biên dịch đọc từ trên xuống. Khi gặp một lời gọi, nó phải biết hàm đó rồi. Bạn có thể viết cả hàm phía trên `main`, hoặc viết một **nguyên mẫu** (prototype): dòng đầu của hàm, kết thúc bằng `;`.')}
${x.run('52-mau', R`
#include <stdio.h>

double average(int a, int b);      // prototype ||| nguyên mẫu
void line(int n);

int main(void) {
    line(12);
    double r = average(7, 8);
    printf("average = %.1f\n", r);
    line(12);
    return 0;
}

double average(int a, int b) {
    int sum = a + b;
    return sum / 2.0;
}

void line(int n) {
    for (int i = 0; i < n; i++) printf("-");
    printf("\n");
}
`)}
${x.tb([['Step', 'Bước'], ['Running', 'Đang chạy'], ['Variables alive', 'Biến đang tồn tại']], [
  ['1', ['`line(12)` prints 12 dashes', '`line(12)` in 12 dấu gạch'], ['in `line`: n = 12, i', 'trong `line`: n = 12, i']],
  ['2', ['`average(7, 8)` starts; copies are made', '`average(7, 8)` bắt đầu; tạo các bản sao'], ['in `average`: a = 7, b = 8', 'trong `average`: a = 7, b = 8']],
  ['3', 'sum = 15', 'a = 7, b = 8, sum = 15'],
  ['4', ['`return 7.5`: a, b and sum disappear', '`return 7.5`: a, b và sum biến mất'], ''],
  ['5', ['back in `main`, 7.5 goes into r', 'quay về `main`, 7.5 được cất vào r'], 'r = 7.5'],
])}
${x.h('The copy, seen with your own eyes', 'Nhìn tận mắt bản sao')}
${x.run('52-banSao', R`
#include <stdio.h>

void addTen(int x) {
    x = x + 10;
    printf("inside:  x = %d\n", x);
}

int withTen(int x) {
    return x + 10;
}

int main(void) {
    int n = 5;
    addTen(n);
    printf("outside: n = %d\n", n);
    n = withTen(n);
    printf("outside: n = %d\n", n);
    return 0;
}
`)}
${x.p('`addTen` changed its own copy. `withTen` gave an answer, and `main` chose to keep it with `n = …`. For one result, returning it is the simplest way.', '`addTen` chỉ đổi bản sao của nó. `withTen` đưa ra câu trả lời, và `main` quyết định giữ lại bằng `n = …`. Khi chỉ có một kết quả thì trả về là cách đơn giản nhất.')}
${x.p('`return` also ends the function at once. That makes yes/no functions short:', '`return` còn kết thúc hàm ngay lập tức. Nhờ vậy các hàm trả lời có/không viết rất ngắn:')}
${x.run('52-nto', R`
#include <stdio.h>

int isPrime(int n) {
    if (n < 2) return 0;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) return 0;    // found a divisor: finished ||| thấy ước số: xong
    }
    return 1;
}

int main(void) {
    for (int n = 1; n <= 20; n++) {
        if (isPrime(n)) printf("%d ", n);
    }
    printf("\n");
    return 0;
}
`)}
${x.loi()}
${x.p('**Forgetting to return.** The caller receives an unpredictable value; using it is undefined behaviour.', '**Quên trả về.** Nơi gọi nhận được một giá trị không đoán trước được; dùng giá trị đó là hành vi không xác định.')}
${x.err('52-return', R`
#include <stdio.h>

int twice(int n) {
    int r = n * 2;
    printf("r = %d\n", r);
}

int main(void) {
    printf("%d\n", twice(4));
    return 0;
}
`)}
${x.p('**Calling with the wrong number of arguments.**', '**Gọi hàm với sai số lượng đối số.**')}
${x.err('52-doiso', R`
int sum(int a, int b) {
    return a + b;
}

int main(void) {
    return sum(3);
}
`)}
${x.p('**Throwing the answer away.** `withTen(n);` alone computes 15 and forgets it. Nothing is stored. The compiler says nothing with our flags.', '**Bỏ phí câu trả lời.** Viết mỗi `withTen(n);` thì máy tính ra 15 rồi quên luôn, không cất vào đâu cả. Với các cờ của chúng ta, trình biên dịch không báo gì.')}
${x.p('**Repeating the types in a call.** Write `sum(3, 5)` or `sum(x, y)`, not `sum(int x, int y)`.', '**Viết lại kiểu trong lời gọi.** Viết `sum(3, 5)` hoặc `sum(x, y)`, không viết `sum(int x, int y)`.')}
${x.bt(
  { q: ['Write `int maxOf(int a, int b)` and use it to find the largest of **three** numbers.', 'Viết `int maxOf(int a, int b)` rồi dùng nó để tìm số lớn nhất trong **ba** số.'], g: ['A call can be an argument: `maxOf(maxOf(a, b), c)`.', 'Một lời gọi có thể làm đối số: `maxOf(maxOf(a, b), c)`.'], s: x.run('52-bt1', R`
#include <stdio.h>

int maxOf(int a, int b) {
    if (a > b) return a;
    return b;
}

int main(void) {
    printf("%d\n", maxOf(maxOf(4, 9), 7));
    return 0;
}
`) },
  { q: ['Write `long long factorial(int n)` (giai thừa): 5! = 1 × 2 × 3 × 4 × 5.', 'Viết `long long factorial(int n)` tính giai thừa (factorial): 5! = 1 × 2 × 3 × 4 × 5.'], g: ['The accumulator starts at 1, not 0.', 'Biến tích luỹ bắt đầu từ 1, không phải 0.'], s: x.run('52-bt2', R`
#include <stdio.h>

long long factorial(int n) {
    long long r = 1;
    for (int i = 2; i <= n; i++) r *= i;
    return r;
}

int main(void) {
    printf("%lld %lld %lld\n", factorial(0), factorial(5), factorial(20));
    return 0;
}
`) },
  { q: ['Write `double shippingFee(double kg)`: 20,000 đ up to 2 kg, then 5,000 đ for each extra kg. Test with 1, 2 and 3.5.', 'Viết `double shippingFee(double kg)`: 20.000 đ cho tới 2 kg, sau đó mỗi kg thêm 5.000 đ. Thử với 1, 2 và 3.5.'], s: ['Return 20000 when `kg <= 2`; otherwise return `20000 + (kg - 2) * 5000`. Answers: 20000, 20000, 27500.', 'Trả về 20000 khi `kg <= 2`; ngược lại trả về `20000 + (kg - 2) * 5000`. Đáp án: 20000, 20000, 27500.'] },
  { q: ['Write `int gcd(int a, int b)`, the greatest common divisor (ước chung lớn nhất). Trace it for 48 and 18.', 'Viết `int gcd(int a, int b)` tìm ước chung lớn nhất (greatest common divisor). Chạy tay với 48 và 18.'], g: ['While b is not 0: r = a % b, a = b, b = r.', 'Khi b còn khác 0: r = a % b, a = b, b = r.'], s: `${x.run('52-bt4', R`
#include <stdio.h>

int gcd(int a, int b) {
    while (b != 0) {
        int r = a % b;
        a = b;
        b = r;
    }
    return a;
}

int main(void) {
    printf("%d\n", gcd(48, 18));
    return 0;
}
`)}\n<p>${t('(48, 18) → (18, 12) → (12, 6) → (6, 0): the answer is 6.', '(48, 18) → (18, 12) → (12, 6) → (6, 0): đáp án là 6.')}</p>` },
)}
${x.may()}
`}));

export const b53 = bai((x, t) => ({
  mt: x.mt(
    ['say where a variable can be used and when it disappears', 'nói được một biến dùng được ở đâu và khi nào thì mất'],
    ['explain what happens when two variables have the same name', 'giải thích điều xảy ra khi hai biến trùng tên'],
    ['show with an example why global variables cause trouble', 'đưa ra ví dụ cho thấy vì sao biến toàn cục gây rắc rối'],
    ['use a library function and know which header it needs', 'dùng hàm thư viện và biết cần `#include` tệp nào'],
  ),
  than: `
${x.h('Two questions: where and how long', 'Hai câu hỏi: ở đâu và bao lâu')}
${x.p('**Scope** (phạm vi) answers "**where** may I write this name?". **Lifetime** (thời gian sống) answers "**how long** does its memory exist?". A variable declared inside `{ }` can be used from its declaration to the closing `}` of that block.', '**Phạm vi** (scope) trả lời "được viết tên này **ở đâu**?". **Thời gian sống** (lifetime) trả lời "ô nhớ của nó tồn tại **bao lâu**?". Biến khai báo trong `{ }` dùng được từ chỗ khai báo tới dấu `}` đóng khối đó.')}
${x.tb([['Kind', 'Loại'], ['Declared', 'Khai báo ở'], ['Visible in', 'Thấy được ở'], ['Lives', 'Sống bao lâu'], ['Starting value', 'Giá trị ban đầu']], [
  [['local', 'cục bộ (local)'], ['inside a function or a block', 'trong một hàm hoặc một khối'], ['that block', 'chính khối đó'], ['until the block ends', 'tới khi khối kết thúc'], ['none: garbage', 'không có: giá trị rác']],
  [['parameter', 'tham số (parameter)'], ['between the brackets of a function', 'trong ngoặc tròn của hàm'], ['that function', 'chính hàm đó'], ['until the function returns', 'tới khi hàm trả về'], ['the argument', 'giá trị của đối số']],
  [['global', 'toàn cục (global)'], ['outside all functions', 'ngoài mọi hàm'], ['the rest of the file', 'phần còn lại của tệp'], ['the whole program', 'suốt chương trình'], '0'],
])}
${x.h('Traced example: one name, three variables', 'Ví dụ chạy tay: một cái tên, ba biến')}
${x.run('53-ten', R`
#include <stdio.h>

int n = 100;               // global ||| toàn cục

void f(void) {
    n = n + 1;             // the global n ||| biến n toàn cục
    printf("f:     %d\n", n);
}

int main(void) {
    int n = 5;             // hides the global one ||| che mất biến toàn cục
    f();
    for (int i = 0; i < 1; i++) {
        int n = 7;         // hides the n of main ||| che mất n của main
        printf("block: %d\n", n);
    }
    printf("main:  %d\n", n);
    return 0;
}
`)}
${x.tb([['Moment', 'Thời điểm'], ['global n', 'n toàn cục'], ['n of main', 'n của main'], ['n of the block', 'n của khối']], [
  [['start of main', 'đầu main'], '100', '5', '–'], [['inside f', 'trong f'], '**101**', ['5 (not visible)', '5 (không thấy được)'], '–'], [['inside the for', 'trong for'], '101', ['5 (hidden)', '5 (bị che)'], '7'], [['after the for', 'sau for'], '101', '5', ['gone', 'đã mất']],
])}
${x.p('The nearest declaration wins. This is called **shadowing** (che tên). It is legal, and very confusing. Use different names.', 'Khai báo gần nhất thắng. Việc này gọi là **che tên** (shadowing). Nó hợp lệ nhưng rất dễ nhầm. Hãy đặt tên khác nhau.')}
${x.h('Why global variables cause trouble', 'Vì sao biến toàn cục gây rắc rối')}
${x.run('53-toanCuc', R`
#include <stdio.h>

int i;                                   // shared by everyone ||| ai cũng dùng chung

void printStars(void) {
    for (i = 0; i < 3; i++) printf("*");
    printf("\n");
}

int main(void) {
    for (i = 0; i < 3; i++) {
        printStars();
    }
    printf("finished, i = %d\n", i);
    return 0;
}
`)}
${x.p('We wanted three lines of stars and got one. `printStars` left `i` at 3; back in `main`, `i++` made it 4 and the loop ended. The bug is in a function that looks perfectly innocent. Declare `int i` inside each `for` and it disappears.', 'Ta muốn ba dòng sao nhưng chỉ được một. `printStars` để lại `i` bằng 3; quay về `main`, `i++` làm nó thành 4 và vòng lặp kết thúc. Lỗi nằm trong một hàm trông hoàn toàn vô hại. Chỉ cần khai báo `int i` ngay trong mỗi `for` là hết.')}
${x.h('Functions from the library', 'Hàm có sẵn trong thư viện')}
${x.p('A library function is written by someone else; you only need its prototype, and the header gives you that. Look up three things: which header, what it needs, what it gives back.', 'Hàm thư viện do người khác viết sẵn; bạn chỉ cần nguyên mẫu của nó, và tệp header cung cấp điều đó. Khi tra cứu, tìm ba thứ: header nào, cần gì, trả về gì.')}
${x.tb([['You need', 'Bạn cần'], ['Function', 'Hàm'], ['Header', 'Header']], [
  [['print, read', 'in, đọc'], '`printf`, `scanf`', '`<stdio.h>`'], [['square root, power', 'căn bậc hai, luỹ thừa'], '`sqrt`, `pow`', '`<math.h>`'], [['length of a text', 'độ dài chuỗi'], '`strlen`', '`<string.h>`'], [['random number, memory', 'số ngẫu nhiên, cấp phát bộ nhớ'], '`rand`, `malloc`', '`<stdlib.h>`'], [['is it a letter?', 'có phải chữ cái không?'], '`isalpha`', '`<ctype.h>`'],
])}
${x.loi()}
${x.p('**Using a variable outside its block.**', '**Dùng biến ở ngoài khối của nó.**')}
${x.err('53-ngoai', R`
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 3; i++) {
        int square = i * i;
    }
    printf("%d\n", square);
    return 0;
}
`)}
${x.p('The error is on line 7: `square` ended at the `}` on line 6. Declare it before the loop if you need it afterwards.', 'Lỗi ở dòng 7: `square` đã kết thúc ở dấu `}` dòng 6. Nếu sau vòng lặp còn cần, hãy khai báo nó trước vòng lặp.')}
${x.p('**Declaring the parameter again.** `int f(int a) { int a; … }` is an error, because `a` already exists. The value has been put there by the call.', '**Khai báo lại tham số.** `int f(int a) { int a; … }` là lỗi, vì `a` đã có rồi. Lời gọi hàm đã đặt sẵn giá trị vào đó.')}
${x.p('**Expecting a local variable to remember.** A counter declared inside a function starts again at every call. Return the new value, or let `main` keep the counter.', '**Mong biến cục bộ nhớ được giá trị cũ.** Biến đếm khai báo trong hàm sẽ bắt đầu lại ở mỗi lần gọi. Hãy trả về giá trị mới, hoặc để `main` giữ biến đếm.')}
${x.bt(
  { q: ['In the first program, which line must you delete so that `main` prints 101?', 'Trong chương trình đầu, phải xoá dòng nào để `main` in ra 101?'], s: ['`int n = 5;` in `main`. Then `n` there means the global one, and `f` has already raised it to 101.', 'Dòng `int n = 5;` trong `main`. Khi đó `n` ở đây là biến toàn cục, và `f` đã tăng nó lên 101.'] },
  { q: ['Repair the star program so that it prints three lines. Change only two lines.', 'Sửa chương trình in sao để ra đúng ba dòng. Chỉ được đổi hai dòng.'], g: ['`for (int i = 0; …`', '`for (int i = 0; …`'] },
  { q: ['Rewrite this without global variables: `int a, b; void add(void) { printf("%d\\n", a + b); }`.', 'Viết lại đoạn này mà không dùng biến toàn cục: `int a, b; void add(void) { printf("%d\\n", a + b); }`.'], s: x.run('53-bt3', R`
#include <stdio.h>

int add(int a, int b) {
    return a + b;
}

int main(void) {
    printf("%d\n", add(3, 4));
    return 0;
}
`) },
  { q: ['Count how many times a function is called, without a global variable: the function receives the counter and returns the new one.', 'Đếm số lần một hàm được gọi mà không dùng biến toàn cục: hàm nhận biến đếm và trả về giá trị mới.'], s: x.run('53-bt4', R`
#include <stdio.h>

int hello(int count) {
    count++;
    printf("call number %d\n", count);
    return count;
}

int main(void) {
    int count = 0;
    count = hello(count);
    count = hello(count);
    printf("total: %d\n", count);
    return 0;
}
`) },
)}
${x.may()}
`}));

export const ws2 = bai((x, t) => ({
  mt: x.mt(
    ['build a menu program that keeps running until the user leaves', 'xây một chương trình menu chạy tới khi người dùng chọn thoát'],
    ['give each menu item its own function', 'cho mỗi mục của menu một hàm riêng'],
    ['handle "no data yet" and "wrong choice"', 'xử lý được "chưa có dữ liệu" và "chọn sai"'],
  ),
  than: `
${x.h('Requirement in detail', 'Yêu cầu chi tiết')}
${x.ul(
  ['The menu appears again after every choice, until 4.', 'Menu hiện lại sau mỗi lần chọn, cho tới khi chọn 4.'],
  ['Choice 1 asks how many marks (1 to 50) and reads them. Choosing 1 again replaces the old marks.', 'Chọn 1: hỏi có bao nhiêu điểm (1 đến 50) rồi đọc từng điểm. Chọn 1 lần nữa thì thay các điểm cũ.'],
  ['Choices 2 and 3 say "No marks yet" when nothing has been entered.', 'Chọn 2 và 3: nếu chưa nhập gì thì báo "No marks yet".'],
  ['Any other number: "Wrong choice", and the menu comes back.', 'Số khác: báo "Wrong choice" rồi quay lại menu.'],
)}
${x.p('The marks are kept in an **array** (mảng), a row of numbered boxes: `marks[0]`, `marks[1]`, … Lesson 8.1 explains arrays fully. Here you need only three facts: `double marks[50];` makes 50 boxes, `marks[i]` is box number i, and a function that receives an array can fill it.', 'Các điểm được giữ trong một **mảng** (array), tức một dãy ô có đánh số: `marks[0]`, `marks[1]`, … Bài 8.1 giải thích đầy đủ. Ở đây chỉ cần ba điều: `double marks[50];` tạo 50 ô, `marks[i]` là ô số i, và hàm nhận một mảng thì ghi vào được.')}
${x.h('Structure', 'Cấu trúc')}
${x.tb([['Function', 'Hàm'], ['Needs', 'Nhận'], ['Returns', 'Trả về']], [
  ['`nhapDiem`', ['the array and its size', 'mảng và sức chứa'], ['how many marks were read', 'số điểm đã đọc']],
  ['`tinhTrungBinh`', ['the array and the count n', 'mảng và số lượng n'], ['the average', 'điểm trung bình']],
  ['`timMax`', ['the array and n', 'mảng và n'], ['the highest mark', 'điểm cao nhất']],
  ['`main`', '–', ['holds the data, shows the menu, calls the others', 'giữ dữ liệu, hiện menu, gọi các hàm khác']],
])}
${x.h('Plan', 'Kế hoạch từng bước')}
${x.ol(
  ['Write only the menu: `do { print; read; switch } while (choice != 4);`. Each `case` just prints its own name. Compile, run, try 1, 9, 4.', 'Chỉ viết menu trước: `do { in; đọc; switch } while (choice != 4);`. Mỗi `case` tạm in tên của nó. Biên dịch, chạy, thử 1, 9, 4.'],
  ['Write `nhapDiem`. Call it from `case 1`, and print n afterwards to be sure.', 'Viết `nhapDiem`. Gọi nó ở `case 1`, tạm in n ra để chắc chắn.'],
  ['Write `tinhTrungBinh`. Call it only when n > 0.', 'Viết `tinhTrungBinh`. Chỉ gọi khi n > 0.'],
  ['Write `timMax`. Start with `marks[0]`, not with 0.', 'Viết `timMax`. Bắt đầu từ `marks[0]`, đừng bắt đầu từ 0.'],
  ['Remove the temporary prints. Run the table of tests.', 'Xoá các dòng in tạm. Chạy hết bảng kiểm thử.'],
)}
${x.h('Expected run', 'Lần chạy mẫu')}
${x.p('Write yours first. Then compare with this complete program and its real session.', 'Hãy viết bản của bạn trước. Sau đó mới so với chương trình đầy đủ và phiên chạy thật này.')}
<details><summary>${t('Full solution and its real output', 'Lời giải đầy đủ và kết quả chạy thật')}</summary>
${x.run('ws2', R`
#include <stdio.h>
#define MAX 50

int nhapDiem(double marks[], int max) {
    int n;
    do {
        printf("How many marks (1-%d)? ", max);
        scanf("%d", &n);
    } while (n < 1 || n > max);
    for (int i = 0; i < n; i++) {
        do {
            printf("Mark %d: ", i + 1);
            scanf("%lf", &marks[i]);
        } while (marks[i] < 0 || marks[i] > 10);
    }
    return n;
}

double tinhTrungBinh(double marks[], int n) {
    double sum = 0;
    for (int i = 0; i < n; i++) sum += marks[i];
    return sum / n;
}

double timMax(double marks[], int n) {
    double max = marks[0];
    for (int i = 1; i < n; i++) {
        if (marks[i] > max) max = marks[i];
    }
    return max;
}

int main(void) {
    double marks[MAX];
    int n = 0, choice;
    do {
        printf("1.Enter 2.Average 3.Highest 4.Exit > ");
        scanf("%d", &choice);
        switch (choice) {
            case 1:
                n = nhapDiem(marks, MAX);
                break;
            case 2:
                if (n == 0) printf("No marks yet\n");
                else printf("Average: %.2f\n", tinhTrungBinh(marks, n));
                break;
            case 3:
                if (n == 0) printf("No marks yet\n");
                else printf("Highest: %.1f\n", timMax(marks, n));
                break;
            case 4:
                printf("Bye\n");
                break;
            default:
                printf("Wrong choice\n");
        }
    } while (choice != 4);
    return 0;
}
`, { nhap: ['2', '1', '3', '7', '12', '8.5', '6', '2', '3', '9', '4'] })}
</details>
${x.p('Trace of `timMax` for the marks 7, 8.5, 6:', 'Chạy tay `timMax` với các điểm 7, 8.5, 6:')}
${x.tb(['i', '`marks[i]`', '`marks[i] > max`', 'max'], [[['before', 'trước vòng lặp'], '', '', '7'], ['1', '8.5', ['true', 'đúng'], '**8.5**'], ['2', '6', ['false', 'sai'], '8.5']])}
${x.loi()}
${x.ul(
  ['**The average is `nan`.** You divided 0 by 0 because n was 0. Test `n == 0` before the call.', '**Trung bình ra `nan`.** Bạn đã chia 0 cho 0 vì n bằng 0. Hãy kiểm tra `n == 0` trước khi gọi.'],
  ['**You choose 4 and the menu still comes back.** The loop condition is wrong: it must be `choice != 4`.', '**Chọn 4 mà menu vẫn hiện lại.** Điều kiện vòng lặp sai: phải là `choice != 4`.'],
  ['**The highest mark is 0 for a class of negative numbers.** Not possible for marks, but it happens with temperatures. That is why `max` starts at the first element.', '**Số lớn nhất ra 0 khi mọi số đều âm.** Với điểm thì không xảy ra, nhưng với nhiệt độ thì có. Vì vậy `max` phải bắt đầu từ phần tử đầu tiên.'],
  ['**The program loops forever after you type a letter.** `scanf("%d")` cannot read "a", so the letter stays in the buffer. Lesson 2.3 shows how to test the value returned by `scanf`.', '**Gõ một chữ cái là chương trình lặp mãi.** `scanf("%d")` không đọc được "a" nên chữ đó nằm lại trong bộ đệm. Bài 2.3 chỉ cách kiểm tra giá trị `scanf` trả về.'],
)}
${x.h('Tests to run before you hand in', 'Bảng kiểm thử trước khi nộp')}
${x.tb([['Type', 'Gõ'], ['Expected', 'Mong đợi']], [
  [['2 right after the start', '2 ngay khi mới mở'], 'No marks yet'], [['1, then 0', '1, rồi 0'], ['asks for the count again', 'hỏi lại số lượng']], [['a mark of 12', 'điểm 12'], ['asks for the same mark again', 'hỏi lại đúng điểm đó']], ['9', 'Wrong choice'], [['1 mark only: 7', 'chỉ một điểm: 7'], ['average 7.00, highest 7.0', 'trung bình 7.00, cao nhất 7.0']],
])}
${x.bt(
  { q: ['Add an item "Lowest mark".', 'Thêm mục "Điểm thấp nhất".'], g: ['Copy `timMax` and change one sign and the names.', 'Chép `timMax`, đổi một dấu so sánh và các tên.'] },
  { q: ['Add an item "How many passed" (mark ≥ 5).', 'Thêm mục "Bao nhiêu người đạt" (điểm ≥ 5).'], g: ['A counter that starts at 0.', 'Một biến đếm bắt đầu từ 0.'] },
  { q: ['Move the menu text and the reading of the choice into `int showMenu(void)`.', 'Đưa phần in menu và đọc lựa chọn vào hàm `int showMenu(void)`.'], g: ['It returns the choice; `main` becomes `choice = showMenu();`.', 'Hàm trả về lựa chọn; `main` chỉ còn `choice = showMenu();`.'] },
)}
${x.may()}
`}));
