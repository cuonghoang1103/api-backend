/** PRF192 · phần đọc viết tay cho bài 2.1, 2.2, 2.3 (27/12/2026). */
import { bai, R } from './_c.mjs';

export const b21 = bai((x, t) => ({
  mt: x.mt(
    ['declare a variable, give it a value and change it later', 'khai báo một biến, cho nó giá trị và thay đổi về sau'],
    ['explain why `=` in C is an order, not an equation', 'giải thích vì sao `=` trong C là một mệnh lệnh, không phải phương trình'],
    ['swap two variables and trace the values in a table', 'đổi chỗ giá trị hai biến và lập bảng theo dõi từng bước'],
    ['choose between `const` and `#define`, and name things well', 'chọn được giữa `const` và `#define`, đặt tên dễ hiểu'],
  ),
  than: `
${x.h('One line, three pieces of information', 'Một dòng, ba thông tin')}
${x.p('`int age = 20;` tells the machine three things. **Type** (kiểu): `int`, a whole number. **Name** (tên): `age`, the label on the drawer. **Value** (giá trị): 20, what is inside now. The type and the name never change. The value can change as often as you like.', '`int age = 20;` cho máy biết ba điều. **Kiểu** (type): `int`, số nguyên. **Tên** (name): `age`, cái nhãn dán trên ngăn tủ. **Giá trị** (value): 20, thứ đang nằm bên trong. Kiểu và tên không đổi nữa. Giá trị thì đổi bao nhiêu lần cũng được.')}
${x.tb([['What you write', 'Bạn viết'], ['What it is called', 'Tên gọi'], ['What happens', 'Điều xảy ra']], [
  ['`int age;`', ['declaration', 'khai báo (declaration)'], ['a drawer is reserved, nothing useful inside yet', 'giữ một ngăn, bên trong chưa có gì dùng được']],
  ['`age = 20;`', ['assignment', 'phép gán (assignment)'], ['20 is put into the drawer; the old value is gone', '20 được cất vào ngăn; giá trị cũ mất']],
  ['`int age = 20;`', ['declaration with initialization', 'khai báo kèm khởi tạo (initialization)'], ['both at once; the safest way', 'làm cả hai cùng lúc; cách an toàn nhất']],
])}
${x.h('= means "put into"', 'Dấu = nghĩa là "cất vào"')}
${x.p('In mathematics `x = x + 1` is impossible. In C it is a normal order: compute the right side first, then put the result into the variable on the left.', 'Trong toán, `x = x + 1` là vô lý. Trong C đó là một mệnh lệnh bình thường: tính vế phải trước, rồi cất kết quả vào biến ở vế trái.')}
${x.run('21-swap', R`
#include <stdio.h>

int main(void) {
    int a = 3, b = 8;
    int temp = a;      // keep a before losing it ||| cất a lại trước khi mất nó
    a = b;
    b = temp;
    printf("a = %d, b = %d\n", a, b);
    a = a + 1;
    printf("a = %d, b = %d\n", a, b);
    return 0;
}
`)}
${x.tb([['After line', 'Sau dòng'], 'a', 'b', 'temp'], [['4', '3', '8', '–'], ['5', '3', '8', '3'], ['6', '**8**', '8', '3'], ['7', '8', '**3**', '3'], ['9', '**9**', '3', '3']])}
${x.p('Why the extra variable? After line 6 the 3 is no longer in `a`. If you had not copied it into `temp`, it would be lost and both would be 8. Think of two glasses, one with water and one with milk: to exchange them you need a third glass.', 'Vì sao cần thêm một biến? Sau dòng 6, số 3 không còn trong `a` nữa. Nếu chưa chép nó sang `temp` thì nó mất, và cả hai đều bằng 8. Hãy nghĩ tới hai cái cốc, một cốc nước và một cốc sữa: muốn đổi cho nhau thì phải có cốc thứ ba.')}
${x.h('Constants: const or #define', 'Hằng số: const hay #define')}
${x.run('21-hang', R`
#include <stdio.h>
#define VAT_PERCENT 10

int main(void) {
    const int price = 50000;
    int tax = price * VAT_PERCENT / 100;
    printf("Tax: %d\n", tax);
    printf("Pay: %d\n", price + tax);
    return 0;
}
`)}
${x.tb([['', ''], '`const int price = 50000;`', '`#define VAT_PERCENT 10`'], [
  [['What it is', 'Nó là gì'], ['a real variable that cannot be changed; it has a type', 'một biến thật, có kiểu, nhưng không cho sửa'], ['a text replacement done before compiling; no type', 'phép thay chữ làm trước khi biên dịch; không có kiểu']],
  [['Ends with `;`', 'Kết thúc bằng `;`'], ['yes', 'có'], ['no', 'không']],
  [['Common use', 'Hay dùng cho'], ['a fixed value inside a function', 'giá trị cố định trong một hàm'], ['the size of an array, a limit used everywhere', 'kích thước mảng, giới hạn dùng ở nhiều nơi']],
])}
${x.p('Both are better than writing 10 in twenty places. If the tax changes, you edit one line.', 'Cả hai đều tốt hơn viết số 10 ở hai mươi chỗ. Khi thuế đổi, bạn chỉ sửa một dòng.')}
${x.loi()}
${x.p('**Changing a constant.**', '**Sửa một hằng số.**')}
${x.err('21-const', R`
#include <stdio.h>

int main(void) {
    const int max = 100;
    max = 200;
    printf("%d\n", max);
    return 0;
}
`)}
${x.p('**Using a variable before giving it a value.** The compiler only warns; the program still gets built. What it prints cannot be predicted, because reading such a variable is **undefined behaviour** (hành vi không xác định): the C standard promises nothing.', '**Dùng biến khi chưa cho giá trị.** Trình biên dịch chỉ cảnh báo, chương trình vẫn được tạo ra. Không đoán được nó in gì, vì đọc một biến như vậy là **hành vi không xác định** (undefined behaviour): chuẩn C không hứa điều gì cả.')}
${x.err('21-rac', R`
#include <stdio.h>

int main(void) {
    int sum;
    sum = sum + 5;
    printf("%d\n", sum);
    return 0;
}
`)}
${x.p('**Declaring the same name twice.** The second `int` is the mistake. Write `int` only the first time.', '**Khai báo một tên hai lần.** Chữ `int` thứ hai là chỗ sai. Chỉ viết `int` ở lần đầu.')}
${x.err('21-hai', R`
#include <stdio.h>

int main(void) {
    int count = 1;
    int count = 2;
    printf("%d\n", count);
    return 0;
}
`)}
${x.bt(
  { q: ['Which names are allowed: `total2`, `2total`, `my-score`, `_x`, `float`, `Total`?', 'Tên nào hợp lệ: `total2`, `2total`, `my-score`, `_x`, `float`, `Total`?'], s: ['Allowed: `total2`, `_x`, `Total`. Not allowed: `2total` starts with a digit, `my-score` contains a minus sign, `float` is a keyword.', 'Hợp lệ: `total2`, `_x`, `Total`. Không hợp lệ: `2total` bắt đầu bằng chữ số, `my-score` có dấu trừ, `float` là từ khoá.'] },
  { q: ['`int x = 5; int y = x; x = 10;` What is `y` now?', '`int x = 5; int y = x; x = 10;` Lúc này `y` bằng mấy?'], g: ['`y = x` copies the value once. It does not tie the two together.', '`y = x` chỉ chép giá trị một lần, không buộc hai biến vào nhau.'], s: ['`y` is still 5.', '`y` vẫn là 5.'] },
  { q: ['Store your birth year and the year 2026 in two variables, then print your age.', 'Lưu năm sinh và năm 2026 vào hai biến, rồi in tuổi.'], s: x.run('21-bt3', R`
#include <stdio.h>

int main(void) {
    int birthYear = 2007;
    int thisYear = 2026;
    int age = thisYear - birthYear;
    printf("Age: %d\n", age);
    return 0;
}
`) },
  { q: ['Move the values of three variables in a circle: `a` gets `b`, `b` gets `c`, `c` gets the old `a`. Make a table like the one above.', 'Xoay vòng giá trị ba biến: `a` nhận `b`, `b` nhận `c`, `c` nhận `a` cũ. Lập bảng như ở trên.'], g: ['One extra variable is still enough.', 'Vẫn chỉ cần thêm một biến.'], s: x.run('21-bt4', R`
#include <stdio.h>

int main(void) {
    int a = 1, b = 2, c = 3;
    int temp = a;
    a = b;
    b = c;
    c = temp;
    printf("%d %d %d\n", a, b, c);
    return 0;
}
`) },
)}
${x.may()}
`}));

export const b22 = bai((x, t) => ({
  mt: x.mt(
    ['pick a type for a piece of data: `int`, `double`, `char`', 'chọn đúng kiểu cho một dữ liệu: `int`, `double`, `char`'],
    ['say how many bytes a type uses and what its limits are', 'nói được mỗi kiểu chiếm bao nhiêu byte và giới hạn của nó'],
    ['avoid the two number traps: integer division and overflow', 'tránh hai bẫy về số: chia số nguyên và tràn số'],
    ['use a `char` as a letter and as a small number', 'dùng `char` vừa như chữ cái, vừa như một số nhỏ'],
  ),
  than: `
${x.h('Why types exist', 'Vì sao phải có kiểu')}
${x.p('Memory holds only 0 and 1. One **bit** is a single 0 or 1; eight bits make one **byte**. The four bytes that store the whole number 65 mean something else when read as a real number. The **type** (kiểu dữ liệu) tells the machine how many bytes to take and how to read them.', 'Bộ nhớ chỉ chứa 0 và 1. Một **bit** là một chữ số 0 hoặc 1; tám bit là một **byte**. Bốn byte đang chứa số nguyên 65, nếu đọc theo kiểu số thực, sẽ ra thứ khác hẳn. **Kiểu dữ liệu** (type) cho máy biết cần lấy bao nhiêu byte và đọc chúng theo cách nào.')}
${x.p('You can ask the machine for the exact sizes. `sizeof` gives the number of bytes; `%zu` is the format for that kind of number.', 'Bạn có thể hỏi thẳng máy. `sizeof` cho số byte; `%zu` là ký hiệu in dành cho loại số này.')}
${x.run('22-sizeof', R`
#include <stdio.h>
#include <limits.h>

int main(void) {
    printf("char   %zu byte\n", sizeof(char));
    printf("int    %zu bytes, %d .. %d\n", sizeof(int), INT_MIN, INT_MAX);
    printf("float  %zu bytes\n", sizeof(float));
    printf("double %zu bytes\n", sizeof(double));
    printf("long long %zu bytes, up to %lld\n", sizeof(long long), LLONG_MAX);
    return 0;
}
`)}
${x.p('These sizes are typical, but the C standard fixes only `char` = 1 byte. For example `long` is 8 bytes on this Mac and 4 bytes on many Windows compilers.', 'Các con số này là thường gặp, còn chuẩn C chỉ cố định `char` = 1 byte. Ví dụ `long` là 8 byte trên máy Mac này, nhưng là 4 byte với nhiều trình biên dịch trên Windows.')}
${x.h('Which type should I pick?', 'Nên chọn kiểu nào?')}
${x.tb([['Data', 'Dữ liệu'], ['Type', 'Kiểu'], ['Reason', 'Lý do']], [
  [['number of students, age, year', 'số sinh viên, tuổi, năm'], '`int`', ['you count them; there is no half student', 'là thứ đếm được; không có nửa sinh viên']],
  [['average mark, height, temperature', 'điểm trung bình, chiều cao, nhiệt độ'], '`double`', ['it has a fraction; more exact than `float`', 'có phần lẻ; chính xác hơn `float`']],
  [['grade A–F, gender M/F, yes/no answer', 'xếp loại A–F, giới tính M/F, trả lời y/n'], '`char`', ['one single sign', 'đúng một ký tự']],
  [['money in đồng for a whole company', 'tiền đồng của cả công ty'], '`long long`', ['3 billion does not fit in an `int`', '3 tỉ không chứa vừa trong `int`']],
])}
${x.h('Traced example: where did the .5 go?', 'Ví dụ chạy tay: phần .5 đi đâu mất?')}
${x.run('22-chia', R`
#include <stdio.h>

int main(void) {
    int total = 17, students = 2;
    double wrong = total / students;
    double right = (double)total / students;
    printf("wrong = %.2f\n", wrong);
    printf("right = %.2f\n", right);
    printf("left over = %d\n", total % students);
    return 0;
}
`)}
${x.tb([['Line', 'Dòng'], ['What is computed', 'Máy tính gì'], ['Value', 'Giá trị']], [
  ['5', ['`17 / 2`: both sides are `int`, so the answer is an `int`', '`17 / 2`: hai vế đều `int` nên kết quả là `int`'], '8'],
  ['5', ['8 is then stored in a `double`. Too late: the .5 is already gone', 'rồi 8 mới cất vào `double`. Đã muộn: phần .5 mất từ trước'], '8.0'],
  ['6', ['`(double)total` turns 17 into 17.0 first', '`(double)total` đổi 17 thành 17.0 trước'], '17.0'],
  ['6', ['`17.0 / 2`: one side is real, so 2 becomes 2.0', '`17.0 / 2`: một vế là số thực nên 2 cũng thành 2.0'], '8.5'],
  ['9', ['`%` is the remainder of a whole division', '`%` là số dư của phép chia nguyên'], '1'],
])}
${x.p('The type of the box on the left has no influence on how the right side is computed.', 'Kiểu của biến ở vế trái không ảnh hưởng gì tới cách tính vế phải.')}
${x.h('A char is a small number', 'char là một số nhỏ')}
${x.run('22-char', R`
#include <stdio.h>

int main(void) {
    char c = 'A';
    printf("%c %d\n", c, c);
    c = c + 2;
    printf("%c %d\n", c, c);
    printf("%d\n", '7' - '0');
    printf("%c\n", 'g' - 'a' + 'A');
    return 0;
}
`)}
${x.p('`%c` shows the letter, `%d` shows its code (mã ASCII). The digits \'0\' to \'9\' have codes 48 to 57, in order. So `\'7\' - \'0\'` is 55 − 48 = 7: that is how a typed digit becomes a real number. The last line moves a small letter to the same place among the capital letters.', '`%c` hiện chữ cái, `%d` hiện mã của nó (mã ASCII). Các ký tự \'0\' đến \'9\' có mã 48 đến 57, theo thứ tự. Vậy `\'7\' - \'0\'` là 55 − 48 = 7: đó là cách đổi một chữ số gõ vào thành số thật. Dòng cuối dời một chữ thường sang đúng vị trí đó trong bảng chữ hoa.')}
${x.loi()}
${x.p('**Overflow (tràn số).** An `int` cannot hold more than 2147483647. Going past it is **undefined behaviour**: you may see a negative number, or something else after another compiler setting. The sanitizer (a checking tool built into the compiler) reports it.', '**Tràn số (overflow).** `int` không chứa được số lớn hơn 2147483647. Vượt qua là **hành vi không xác định**: bạn có thể thấy số âm, hoặc thứ khác khi đổi cài đặt biên dịch. Sanitizer (công cụ kiểm tra có sẵn trong trình biên dịch) sẽ báo ra.')}
${x.san('22-tran', R`
#include <stdio.h>

int main(void) {
    int money = 2000000000;
    int more = 500000000;
    int sum = money + more;
    printf("%d\n", sum);
    long long ok = (long long)money + more;
    printf("%lld\n", ok);
    return 0;
}
`)}
${x.p('**Mixing up \'A\' and "A".** Single quotes hold one character. Double quotes hold a string.', '**Lẫn \'A\' với "A".** Nháy đơn chứa đúng một ký tự. Nháy kép chứa một chuỗi.')}
${x.err('22-nhay', R`
#include <stdio.h>

int main(void) {
    char grade = "A";
    printf("%c\n", grade);
    return 0;
}
`)}
${x.p('**Comparing real numbers with `==`.** 0.1 cannot be stored exactly, so small errors appear.', '**So sánh số thực bằng `==`.** 0.1 không lưu được chính xác, nên có sai số nhỏ.')}
${x.run('22-thuc', R`
#include <stdio.h>
#include <math.h>

int main(void) {
    double s = 0.1 + 0.2;
    printf("%.20f\n", s);
    printf("%d\n", s == 0.3);
    printf("%d\n", fabs(s - 0.3) < 1e-9);
    return 0;
}
`)}
${x.p('0 means false, 1 means true. The second test asks "are they close enough?", and that is the right question.', '0 là sai, 1 là đúng. Phép thử thứ hai hỏi "hai số có đủ gần nhau không?", và đó mới là câu nên hỏi.')}
${x.bt(
  { q: ['Choose a type: number of pages in a book, price of petrol per litre, first letter of a name.', 'Chọn kiểu cho: số trang sách, giá xăng một lít, chữ cái đầu của tên.'], s: ['`int`, `double`, `char`.', '`int`, `double`, `char`.'] },
  { q: ['Without running: what are `9 / 4`, `9 % 4`, `9.0 / 4`, `(double)(9 / 4)`?', 'Không chạy máy: `9 / 4`, `9 % 4`, `9.0 / 4`, `(double)(9 / 4)` bằng bao nhiêu?'], g: ['In the last one, look at what the brackets make happen first.', 'Ở phép cuối, nhìn xem dấu ngoặc bắt cái gì làm trước.'], s: ['2, 1, 2.25 and 2.0. The last one casts after the fraction is already lost.', '2, 1, 2.25 và 2.0. Phép cuối ép kiểu sau khi phần lẻ đã mất.'] },
  { q: ['Turn 135 minutes into hours and minutes: `2h 15m`.', 'Đổi 135 phút thành giờ và phút: `2h 15m`.'], g: ['One uses `/`, the other uses `%`.', 'Một cái dùng `/`, một cái dùng `%`.'], s: x.run('22-bt3', R`
#include <stdio.h>

int main(void) {
    int minutes = 135;
    printf("%dh %dm\n", minutes / 60, minutes % 60);
    return 0;
}
`) },
  { q: ['Print the letter that comes 3 places after a given letter, and go back to A after Z (X → A).', 'In chữ cái đứng sau một chữ cho trước 3 vị trí, hết Z thì quay lại A (X → A).'], g: ['Turn the letter into 0..25 first, add 3, take `% 26`, then add \'A\' again.', 'Đổi chữ cái thành 0..25, cộng 3, lấy `% 26`, rồi cộng lại \'A\'.'], s: x.run('22-bt4', R`
#include <stdio.h>

int main(void) {
    char c = 'X';
    char next = (c - 'A' + 3) % 26 + 'A';
    printf("%c -> %c\n", c, next);
    return 0;
}
`) },
)}
${x.may()}
`}));

export const b23 = bai((x, t) => ({
  mt: x.mt(
    ['print numbers, letters and text with the right placeholder', 'in được số, chữ cái, chuỗi bằng đúng ký hiệu giữ chỗ (placeholder)'],
    ['read one or several values from the keyboard', 'đọc một hoặc nhiều giá trị từ bàn phím'],
    ['explain what `scanf` leaves behind, and why `%c` seems to be skipped', 'giải thích `scanf` để lại gì, và vì sao `%c` có vẻ bị bỏ qua'],
    ['check that the user really typed a number', 'kiểm tra người dùng có thật sự gõ một con số hay không'],
  ),
  than: `
${x.h('How printf fills the blanks', 'printf điền vào chỗ trống thế nào')}
${x.p('The first part, between quotes, is a sentence with blanks. Each `%…` is a blank. The values after the commas go into the blanks from left to right. The number of blanks and values must match, and so must the types.', 'Phần đầu trong dấu nháy là một câu có chỗ trống. Mỗi `%…` là một chỗ trống. Các giá trị sau dấu phẩy được điền vào từ trái sang phải. Số chỗ trống phải bằng số giá trị, và kiểu cũng phải khớp.')}
${x.tb([['Type', 'Kiểu'], '`printf`', '`scanf`'], [
  ['`int`', '`%d`', '`%d`'], ['`float`', '`%f`', '`%f`'], ['`double`', '`%f`', '**`%lf`**'], ['`char`', '`%c`', ['`" %c"` (with a space)', '`" %c"` (có dấu cách)']], ['`long long`', '`%lld`', '`%lld`'],
])}
${x.p('Look at the `double` row. Printing uses `%f`, reading needs `%lf`. This difference catches almost everyone once.', 'Để ý hàng `double`. Khi in thì dùng `%f`, khi đọc phải dùng `%lf`. Hầu như ai cũng vấp chỗ này một lần.')}
${x.h('A small conversation with the user', 'Một cuộc trò chuyện ngắn với người dùng')}
${x.run('23-hoi', R`
#include <stdio.h>

int main(void) {
    int quantity;
    double price;
    printf("Quantity: ");
    scanf("%d", &quantity);
    printf("Price: ");
    scanf("%lf", &price);
    printf("%d x %.1f = %.2f\n", quantity, price, quantity * price);
    return 0;
}
`, { nhap: ['3', '12.5'] })}
${x.tb([['Line', 'Dòng'], ['What happens', 'Điều xảy ra'], 'quantity', 'price'], [
  ['6', ['the question appears; there is no `\\n`, so the cursor waits on the same line', 'câu hỏi hiện ra; không có `\\n` nên con trỏ chờ trên cùng dòng'], '?', '?'],
  ['7', ['the program stops and waits; you type 3 and press Enter', 'chương trình dừng lại chờ; bạn gõ 3 rồi bấm Enter'], '3', '?'],
  ['9', ['you type 12.5', 'bạn gõ 12.5'], '3', '12.5'],
  ['10', ['three blanks, three values', 'ba chỗ trống, ba giá trị'], '3', '12.5'],
])}
${x.p('**Why `&`?** `scanf` must know **where** to put the value. `quantity` alone gives its content; `&quantity` gives its place in the memory (address, địa chỉ). A delivery person needs your address, not the things already in your house.', '**Vì sao có `&`?** `scanf` cần biết phải cất giá trị **vào đâu**. Viết `quantity` là đưa thứ bên trong; viết `&quantity` là đưa chỗ của nó trong bộ nhớ (địa chỉ, address). Người giao hàng cần địa chỉ nhà bạn, không cần những thứ đang có trong nhà.')}
${x.h('What stays in the keyboard buffer', 'Thứ còn lại trong bộ đệm bàn phím')}
${x.p('What you type waits in a queue called the **buffer** (bộ đệm). The Enter key is a character too: `\\n`. `%d` takes the digits and leaves the `\\n` in the queue. A following `%c` accepts any character, so it takes that `\\n` at once.', 'Những gì bạn gõ nằm chờ trong một hàng đợi gọi là **bộ đệm** (buffer). Phím Enter cũng là một ký tự: `\\n`. `%d` lấy các chữ số và để `\\n` lại trong hàng. Lệnh `%c` tiếp theo nhận bất kỳ ký tự nào, nên nó lấy ngay `\\n` đó.')}
${x.run('23-dem', R`
#include <stdio.h>

int main(void) {
    int age;
    char letter;
    printf("Age: ");
    scanf("%d", &age);
    printf("Letter: ");
    scanf("%c", &letter);
    printf("\ncode of letter = %d\n", letter);
    return 0;
}
`, { nhap: ['18'] })}
${x.p('The program did not wait for a letter. Code 10 is `\\n`. The cure is one space before `%c`: `scanf(" %c", &letter);`. The space means "skip spaces and line ends first".', 'Chương trình không chờ bạn gõ chữ cái. Mã 10 chính là `\\n`. Cách chữa là thêm một dấu cách trước `%c`: `scanf(" %c", &letter);`. Dấu cách nghĩa là "bỏ qua khoảng trắng và dấu xuống dòng trước đã".')}
${x.tb([['Moment', 'Thời điểm'], ['Buffer', 'Bộ đệm'], ['Who takes what', 'Ai lấy gì']], [
  [['you type 18, Enter', 'bạn gõ 18, Enter'], '`1` `8` `\\n`', ''],
  [['after `%d`', 'sau `%d`'], '`\\n`', ['`%d` took 18 and stopped at `\\n`', '`%d` lấy 18 và dừng trước `\\n`']],
  [['after `%c`', 'sau `%c`'], ['empty', 'trống'], ['`%c` took `\\n`', '`%c` lấy `\\n`']],
])}
${x.h('Did the user type a number?', 'Người dùng có gõ số thật không?')}
${x.p('`scanf` returns how many values it managed to read. If you ask for one number and get 0, the user typed something else.', '`scanf` trả về số giá trị nó đọc được. Bạn xin một số mà nhận về 0, tức là người dùng đã gõ thứ khác.')}
${x.run('23-kiem', R`
#include <stdio.h>

int main(void) {
    int n;
    printf("n = ");
    if (scanf("%d", &n) != 1) {
        printf("That is not a whole number.\n");
        return 0;
    }
    printf("n * 2 = %d\n", n * 2);
    return 0;
}
`, { nhap: ['abc'] })}
${x.loi()}
${x.p('**Forgetting `&`.** The compiler warns but still builds the program. When it runs, `scanf` uses the number inside `n` as if it were an address. That is undefined behaviour, and usually a crash.', '**Quên `&`.** Trình biên dịch chỉ cảnh báo và vẫn tạo chương trình. Khi chạy, `scanf` lấy con số đang nằm trong `n` làm địa chỉ. Đó là hành vi không xác định, và thường là chương trình bị dừng đột ngột.')}
${x.err('23-va', R`
#include <stdio.h>

int main(void) {
    int n = 0;
    scanf("%d", n);
    printf("%d\n", n);
    return 0;
}
`, { chay: true, nhap: ['5'], hong: true })}
${x.p('**Reading a `double` with `%f`.** The program runs, and the result is nonsense.', '**Đọc `double` bằng `%f`.** Chương trình vẫn chạy, còn kết quả thì vô nghĩa.')}
${x.err('23-lf', R`
#include <stdio.h>

int main(void) {
    double h = 0;
    scanf("%f", &h);
    printf("%.2f\n", h);
    return 0;
}
`, { chay: true, nhap: ['1.75'] })}
${x.p('**Writing `\\n` inside `scanf`.** `scanf("%d\\n", &n)` keeps waiting until you type something that is not a space or Enter. Leave the `\\n` out.', '**Viết `\\n` trong `scanf`.** `scanf("%d\\n", &n)` cứ chờ mãi tới khi bạn gõ thêm một thứ không phải dấu cách hay Enter. Hãy bỏ `\\n` đi.')}
${x.bt(
  { q: ['Read two whole numbers and print their sum, difference and product, each on its own line.', 'Nhập hai số nguyên, in tổng, hiệu, tích, mỗi kết quả một dòng.'], g: ['`scanf("%d %d", &a, &b)` reads both.', '`scanf("%d %d", &a, &b)` đọc cả hai.'], s: x.run('23-bt1', R`
#include <stdio.h>

int main(void) {
    int a, b;
    printf("Two numbers: ");
    scanf("%d %d", &a, &b);
    printf("Sum: %d\n", a + b);
    printf("Difference: %d\n", a - b);
    printf("Product: %d\n", a * b);
    return 0;
}
`, { nhap: ['9 4'] }) },
  { q: ['Read a temperature in °C (real number) and print it in °F with one digit after the point.', 'Nhập nhiệt độ °C (số thực), in ra °F với một chữ số thập phân.'], g: ['`%lf` to read, `%.1f` to print. Write 9.0 / 5, not 9 / 5.', 'Đọc bằng `%lf`, in bằng `%.1f`. Viết 9.0 / 5, đừng viết 9 / 5.'], s: x.run('23-bt2', R`
#include <stdio.h>

int main(void) {
    double c;
    printf("C: ");
    scanf("%lf", &c);
    printf("F: %.1f\n", c * 9.0 / 5 + 32);
    return 0;
}
`, { nhap: ['36.6'] }) },
  { q: ['Read an age, then a letter for the size of a shirt (S, M, L). Print both. It must not skip the letter.', 'Nhập tuổi, rồi nhập một chữ cái là cỡ áo (S, M, L). In cả hai. Không được bỏ qua chữ cái.'], s: x.run('23-bt3', R`
#include <stdio.h>

int main(void) {
    int age;
    char size;
    printf("Age: ");
    scanf("%d", &age);
    printf("Size: ");
    scanf(" %c", &size);
    printf("%d years, size %c\n", age, size);
    return 0;
}
`, { nhap: ['18', 'M'] }) },
  { q: ['Read a date typed as `27/12/2026` with one `scanf` and print it as `2026-12-27`.', 'Đọc ngày gõ dạng `27/12/2026` bằng một lệnh `scanf` rồi in thành `2026-12-27`.'], g: ['Ordinary characters in the format must be typed exactly: `"%d/%d/%d"`. To print two digits always, use `%02d`.', 'Ký tự thường trong chuỗi định dạng phải được gõ đúng y: `"%d/%d/%d"`. Muốn luôn in đủ hai chữ số, dùng `%02d`.'], s: x.run('23-bt4', R`
#include <stdio.h>

int main(void) {
    int d, m, y;
    printf("Date: ");
    if (scanf("%d/%d/%d", &d, &m, &y) == 3) {
        printf("%d-%02d-%02d\n", y, m, d);
    } else {
        printf("Wrong format\n");
    }
    return 0;
}
`, { nhap: ['5/3/2026'] }) },
)}
${x.may()}
`}));
