/** PRF192 · phần đọc viết tay cho bài 3.1, 3.2 (27/12/2026). */
import { bai, R } from './_c.mjs';

export const b31 = bai((x, t) => ({
  mt: x.mt(
    ['use `/` and `%` to take a number apart digit by digit', 'dùng `/` và `%` để tách một số ra từng chữ số'],
    ['write a condition with `&&`, `||`, `!` and check it with a truth table', 'viết điều kiện bằng `&&`, `||`, `!` và kiểm lại bằng bảng đúng/sai'],
    ['explain the difference between `i++` and `++i`', 'giải thích `i++` khác `++i` thế nào'],
    ['recognise the bit operators and what they do to a small number', 'nhận ra các toán tử bit và biết chúng làm gì với một số nhỏ'],
  ),
  than: `
${x.h('Division has two answers', 'Phép chia có hai kết quả')}
${x.p('Share 17 sweets among 5 children: each gets 3, and 2 are left. In C, `17 / 5` is 3 (the quotient, thương) and `17 % 5` is 2 (the remainder, số dư). `%` works only with whole numbers.', 'Chia 17 cái kẹo cho 5 bạn: mỗi bạn 3 cái, còn thừa 2. Trong C, `17 / 5` là 3 (thương, quotient) và `17 % 5` là 2 (số dư, remainder). `%` chỉ dùng với số nguyên.')}
${x.p('Dividing by 10 removes the last digit; the remainder by 10 is the last digit. With these two you can take any number apart.', 'Chia cho 10 là bỏ chữ số cuối; lấy dư cho 10 là được chữ số cuối. Chỉ với hai phép này, bạn tách được mọi con số.')}
${x.run('31-chuso', R`
#include <stdio.h>

int main(void) {
    int n = 472;
    int units = n % 10;
    n = n / 10;
    int tens = n % 10;
    n = n / 10;
    int hundreds = n % 10;
    printf("%d + %d + %d = %d\n", hundreds, tens, units, hundreds + tens + units);
    return 0;
}
`)}
${x.tb([['After line', 'Sau dòng'], 'n', 'units', 'tens', 'hundreds'], [['4', '472', '–', '–', '–'], ['5', '472', '**2**', '–', '–'], ['6', '**47**', '2', '–', '–'], ['7', '47', '2', '**7**', '–'], ['8', '**4**', '2', '7', '–'], ['9', '4', '2', '7', '**4**']])}
${x.h('True and false are numbers', 'Đúng và sai là các con số')}
${x.p('A comparison gives 1 when it is true (đúng) and 0 when it is false (sai). Going the other way, C treats 0 as false and **every** other number as true, even −5.', 'Một phép so sánh cho 1 khi đúng (true) và 0 khi sai (false). Chiều ngược lại, C coi 0 là sai và **mọi** số khác là đúng, kể cả −5.')}
${x.tb(['A', 'B', ['`A && B` (and, và)', '`A && B` (và)'], ['`A || B` (or, hoặc)', '`A || B` (hoặc)'], ['`!A` (not, không)', '`!A` (không)']], [['1', '1', '1', '1', '0'], ['1', '0', '0', '1', '0'], ['0', '1', '0', '1', '1'], ['0', '0', '0', '0', '1']])}
${x.run('31-logic', R`
#include <stdio.h>

int main(void) {
    int mark = 7, absent = 3;
    printf("%d\n", mark >= 5 && absent <= 12);
    printf("%d\n", mark < 0 || mark > 10);
    printf("%d\n", !(mark >= 5));
    int d = 0;
    printf("%d\n", d != 0 && 100 / d > 5);
    return 0;
}
`)}
${x.p('Line 9 deserves attention. `100 / d` with `d = 0` would stop the program. It does not happen, because `&&` looks at the left side first; when that is false, the right side is never computed. This is called **short-circuit** (đánh giá ngắn mạch). Put the protecting test on the left.', 'Dòng 9 đáng chú ý. `100 / d` với `d = 0` sẽ làm hỏng chương trình. Nhưng điều đó không xảy ra, vì `&&` xét vế trái trước; vế trái sai thì vế phải không được tính nữa. Cách này gọi là **đánh giá ngắn mạch** (short-circuit). Hãy đặt phép kiểm tra bảo vệ ở bên trái.')}
${x.h('i++ and ++i', 'i++ và ++i')}
${x.p('Both add 1. They differ only when the value is used in the same expression. `i++` gives the old value, then adds. `++i` adds first, then gives the new value.', 'Cả hai đều cộng 1. Chúng chỉ khác nhau khi giá trị được dùng ngay trong biểu thức đó. `i++` đưa ra giá trị cũ rồi mới cộng. `++i` cộng trước rồi mới đưa ra giá trị mới.')}
${x.run('31-tang', R`
#include <stdio.h>

int main(void) {
    int i = 5, j = 5;
    int a = i++;
    int b = ++j;
    printf("i=%d a=%d\n", i, a);
    printf("j=%d b=%d\n", j, b);
    return 0;
}
`)}
${x.h('Bit operators, in short', 'Toán tử bit, nói ngắn gọn')}
${x.p('These work on the 0s and 1s of a number. 12 is `1100` and 10 is `1010` in binary (hệ nhị phân).', 'Nhóm này làm việc trên các chữ số 0 và 1 của một số. Trong hệ nhị phân (binary), 12 là `1100` và 10 là `1010`.')}
${x.run('31-bit', R`
#include <stdio.h>

int main(void) {
    int a = 12, b = 10;
    printf("%d %d %d\n", a & b, a | b, a ^ b);
    printf("%d %d\n", a << 1, a >> 1);
    return 0;
}
`)}
${x.tb([['Operator', 'Toán tử'], ['Rule for each column', 'Luật cho từng cột'], ['Work', 'Cách tính'], ['Result', 'Kết quả']], [
  ['`&`', ['1 only if both are 1', '1 chỉ khi cả hai là 1'], '1100 & 1010 = 1000', '8'],
  ['`|`', ['1 if at least one is 1', '1 khi có ít nhất một số 1'], '1100 | 1010 = 1110', '14'],
  ['`^`', ['1 if they differ', '1 khi hai bên khác nhau'], '1100 ^ 1010 = 0110', '6'],
  ['`<< 1`', ['move one place left: doubles', 'dời sang trái một chỗ: gấp đôi'], '1100 → 11000', '24'],
  ['`>> 1`', ['move one place right: halves', 'dời sang phải một chỗ: còn một nửa'], '1100 → 110', '6'],
])}
${x.loi()}
${x.p('**`5 < x < 10` is not a range test.** C computes `5 < x` first and gets 0 or 1, then compares that with 10. The answer would always be true, even for x = 99. This version of clang refuses to build it; many other compilers only warn, or say nothing.', '**`5 < x < 10` không phải phép kiểm tra khoảng.** C tính `5 < x` trước, được 0 hoặc 1, rồi mới so số đó với 10. Kết quả sẽ luôn đúng, kể cả khi x = 99. Bản clang này không chịu biên dịch; nhiều trình biên dịch khác chỉ cảnh báo, hoặc không nói gì.')}
${x.err('31-khoang', R`
#include <stdio.h>

int main(void) {
    int x = 99;
    printf("%d\n", 5 < x < 10);
    return 0;
}
`)}
${x.p('Write both halves: `5 < x && x < 10`.', 'Hãy viết đủ hai nửa: `5 < x && x < 10`.')}
${x.p('**Dividing by zero.** `/ 0` and `% 0` with whole numbers are undefined behaviour. The compiler warns when it can see the zero. When it cannot, the program may stop, or may print a wrong number: on this Mac it printed 0 and went on. Always test the divisor first.', '**Chia cho 0.** `/ 0` và `% 0` với số nguyên là hành vi không xác định. Trình biên dịch cảnh báo khi nó nhìn thấy số 0. Khi không thấy, chương trình có thể dừng, hoặc in ra số sai: trên máy Mac này nó in 0 rồi chạy tiếp. Luôn kiểm tra số chia trước.')}
${x.run('31-khong', R`
#include <stdio.h>

int main(void) {
    int d;
    scanf("%d", &d);
    printf("%d\n", 100 / d);
    printf("still running\n");
    return 0;
}
`, { nhap: ['0'] })}
${x.p('**Using `&` instead of `&&`.** `1 && 2` is true, but `1 & 2` is 0, because the two numbers share no 1. For conditions, always write the double sign.', '**Dùng `&` thay cho `&&`.** `1 && 2` là đúng, nhưng `1 & 2` bằng 0 vì hai số không có chữ số 1 nào trùng cột. Khi viết điều kiện, luôn viết dấu đôi.')}
${x.bt(
  { q: ['Compute by hand: `23 / 4`, `23 % 4`, `4 / 23`, `4 % 23`.', 'Tính tay: `23 / 4`, `23 % 4`, `4 / 23`, `4 % 23`.'], s: ['5, 3, 0, 4.', '5, 3, 0, 4.'] },
  { q: ['Write one condition for each: (a) `n` is even and positive; (b) `c` is a digit; (c) `mark` is outside 0–10.', 'Viết một điều kiện cho mỗi ý: (a) `n` chẵn và dương; (b) `c` là chữ số; (c) `mark` nằm ngoài khoảng 0–10.'], s: ['(a) `n % 2 == 0 && n > 0` (b) `c >= \'0\' && c <= \'9\'` (c) `mark < 0 || mark > 10`', '(a) `n % 2 == 0 && n > 0` (b) `c >= \'0\' && c <= \'9\'` (c) `mark < 0 || mark > 10`'] },
  { q: ['Read an amount in thousands of đồng and print how many notes of 500, 200, 100 are needed, and what is left.', 'Nhập số tiền tính bằng nghìn đồng, in ra cần bao nhiêu tờ 500, 200, 100 và còn lẻ bao nhiêu.'], g: ['Take `/ 500`, keep `% 500`, go on with what is left.', 'Lấy `/ 500`, giữ lại `% 500`, làm tiếp với phần còn lại.'], s: x.run('31-bt3', R`
#include <stdio.h>

int main(void) {
    int m;
    printf("Amount: ");
    scanf("%d", &m);
    printf("500: %d\n", m / 500);
    m %= 500;
    printf("200: %d\n", m / 200);
    m %= 200;
    printf("100: %d\n", m / 100);
    printf("left: %d\n", m % 100);
    return 0;
}
`, { nhap: ['1980'] }) },
  { q: ['A year is a leap year (năm nhuận) if it divides by 4 but not by 100, or if it divides by 400. Print 1 or 0 for a year.', 'Năm nhuận (leap year) là năm chia hết cho 4 mà không chia hết cho 100, hoặc chia hết cho 400. In 1 hoặc 0 cho một năm nhập vào.'], g: ['Join two groups with `||` and use brackets.', 'Nối hai nhóm bằng `||` và dùng ngoặc.'], s: x.run('31-bt4', R`
#include <stdio.h>

int main(void) {
    int y;
    printf("Year: ");
    scanf("%d", &y);
    printf("%d\n", (y % 4 == 0 && y % 100 != 0) || y % 400 == 0);
    return 0;
}
`, { nhap: ['1900'] }) },
)}
${x.may()}
`}));

export const b32 = bai((x, t) => ({
  mt: x.mt(
    ['find the order in which C computes a long expression', 'tìm được thứ tự C tính một biểu thức dài'],
    ['predict the type of a mixed expression', 'đoán được kiểu của một biểu thức trộn nhiều kiểu'],
    ['place a cast `(double)` where it really helps', 'đặt phép ép kiểu `(double)` đúng chỗ có tác dụng'],
    ['spot `=` written instead of `==`', 'nhận ra chỗ viết nhầm `=` thay cho `==`'],
  ),
  than: `
${x.h('Two questions for every expression', 'Hai câu hỏi cho mỗi biểu thức')}
${x.p('**Which operator first?** The higher row of the table wins (precedence, độ ưu tiên). **Same row?** Then go from left to right (associativity, tính kết hợp). Assignment is the exception: it goes from right to left. In the table above, `&&` and `||` share a line, but `&&` is done before `||`.', '**Toán tử nào làm trước?** Hàng cao hơn trong bảng thắng (độ ưu tiên, precedence). **Cùng hàng thì sao?** Đi từ trái sang phải (tính kết hợp, associativity). Phép gán là ngoại lệ: đi từ phải sang trái. Trong bảng ở trên, `&&` và `||` nằm chung một dòng, nhưng `&&` được làm trước `||`.')}
${x.h('Traced example', 'Ví dụ tính từng bước')}
${x.run('32-tinh', R`
#include <stdio.h>

int main(void) {
    int a = 20, b = 6, c = 4;
    int r = a - b * 2 + 9 % c;
    int ok = a > b + 10 && c != 0 || b == 0;
    printf("%d %d\n", r, ok);
    return 0;
}
`, { canh: true })}
${x.tb([['Step', 'Bước'], '`a - b * 2 + 9 % c`', ['Reason', 'Lý do']], [
  ['1', '20 − **12** + 9 % 4', ['`*` and `%` come before `+` and `-`; the left one first', '`*` và `%` trước `+` và `-`; cái bên trái trước']],
  ['2', ['20 − 12 + **1**', '20 − 12 + **1**'], '9 % 4 = 1'],
  ['3', '**8** + 1', ['same row: from left to right', 'cùng hàng: từ trái sang phải']],
  ['4', '**9**', ''],
])}
${x.tb([['Step', 'Bước'], '`a > b + 10 && c != 0 || b == 0`', ['Reason', 'Lý do']], [
  ['1', '20 > **16** && 4 != 0 || 6 == 0', ['arithmetic before comparison', 'số học trước, so sánh sau']],
  ['2', '**1** && **1** || 0', ['comparisons', 'các phép so sánh']],
  ['3', '**1** || 0', ['`&&` before `||`', '`&&` trước `||`']],
  ['4', '**1**', ''],
])}
${x.p('For line 6 the compiler advises brackets around the `&&` part: `\'&&\' within \'||\'`. The result is the same, but a reader no longer has to remember the rule. Write `(a > b + 10 && c != 0) || b == 0`.', 'Với dòng 6, trình biên dịch khuyên thêm ngoặc quanh phần `&&`: `\'&&\' within \'||\'`. Kết quả không đổi, nhưng người đọc khỏi phải nhớ luật. Hãy viết `(a > b + 10 && c != 0) || b == 0`.')}
${x.h('Mixed types: the bigger one wins', 'Trộn kiểu: kiểu rộng hơn thắng')}
${x.p('When an `int` meets a `double`, the `int` is turned into a `double` for that one operation. This is an **implicit conversion** (chuyển kiểu ngầm): you do not write it. A **cast** (ép kiểu) such as `(double)x` is the same thing on request.', 'Khi `int` gặp `double`, `int` được đổi thành `double` cho riêng phép tính đó. Đây là **chuyển kiểu ngầm** (implicit conversion): bạn không phải viết gì. **Ép kiểu** (cast) như `(double)x` là cùng việc đó nhưng do bạn yêu cầu.')}
${x.run('32-tron', R`
#include <stdio.h>

int main(void) {
    int sum = 7, n = 2;
    printf("%.2f\n", 1.0 * sum / n);
    printf("%.2f\n", (double)sum / n);
    printf("%.2f\n", (double)(sum / n));
    printf("%.2f\n", sum / n * 1.0);
    printf("%d\n", (int)3.99);
    return 0;
}
`)}
${x.tb([['Expression', 'Biểu thức'], ['Order', 'Thứ tự tính'], ['Result', 'Kết quả']], [
  ['`1.0 * sum / n`', '1.0 × 7 = 7.0 → 7.0 / 2', '3.50'],
  ['`(double)sum / n`', ['the cast is stronger than `/`: 7.0 / 2', 'ép kiểu mạnh hơn `/`: 7.0 / 2'], '3.50'],
  ['`(double)(sum / n)`', ['brackets first: 7 / 2 = 3, then 3.0', 'trong ngoặc trước: 7 / 2 = 3, rồi mới thành 3.0'], '3.00'],
  ['`sum / n * 1.0`', ['left to right: 3, then 3 × 1.0', 'từ trái sang phải: 3, rồi 3 × 1.0'], '3.00'],
  ['`(int)3.99`', ['cuts the fraction, does not round', 'cắt phần lẻ, không làm tròn'], '3'],
])}
${x.p('To round a positive number, add 0.5 before cutting: `(int)(x + 0.5)`.', 'Muốn làm tròn một số dương, cộng 0.5 trước khi cắt: `(int)(x + 0.5)`.')}
${x.loi()}
${x.p('**`=` in a condition.** The code below always prints "five", and it also changes `x`. This compiler warns even without extra flags; some others stay silent unless you turn warnings on.', '**Viết `=` trong điều kiện.** Đoạn dưới luôn in "five", và còn làm đổi cả `x`. Trình biên dịch này cảnh báo ngay cả khi không bật cờ gì; một số trình khác im lặng nếu bạn chưa bật cảnh báo.')}
${x.err('32-gan', R`
#include <stdio.h>

int main(void) {
    int x = 3;
    if (x = 5) {
        printf("five\n");
    }
    printf("x is now %d\n", x);
    return 0;
}
`, { chay: true })}
${x.p('**`!x == 5` is not "x is not 5".** `!` is stronger than `==`, so C computes `(!x) == 5`, which is never true. Write `x != 5`.', '**`!x == 5` không có nghĩa "x khác 5".** `!` mạnh hơn `==`, nên C tính `(!x) == 5`, và điều này không bao giờ đúng. Hãy viết `x != 5`.')}
${x.p('**`a + b / 2` for an average.** Only `b` is divided. Write `(a + b) / 2.0`.', '**`a + b / 2` để tính trung bình.** Chỉ `b` bị chia. Hãy viết `(a + b) / 2.0`.')}
${x.p('**Changing a variable twice in one expression**, as in `i = i++ + ++i`. The C standard does not say what the result is, so it is undefined behaviour. Use separate lines.', '**Đổi một biến hai lần trong một biểu thức**, như `i = i++ + ++i`. Chuẩn C không quy định kết quả, nên đó là hành vi không xác định. Hãy tách thành nhiều dòng.')}
${x.err('32-kep', R`
#include <stdio.h>

int main(void) {
    int i = 1;
    i = i++ + ++i;
    printf("%d\n", i);
    return 0;
}
`)}
${x.bt(
  { q: ['By hand: `10 - 4 - 3`, `2 * 3 % 4`, `8 / 3 * 3`, `1 + 2 > 2 + 1`.', 'Tính tay: `10 - 4 - 3`, `2 * 3 % 4`, `8 / 3 * 3`, `1 + 2 > 2 + 1`.'], s: ['3, 2, 6, 0.', '3, 2, 6, 0.'] },
  { q: ['Add brackets that do not change the result: `a + b * c > d && !e`.', 'Thêm ngoặc mà không làm đổi kết quả: `a + b * c > d && !e`.'], s: ['`((a + (b * c)) > d) && (!e)`', '`((a + (b * c)) > d) && (!e)`'] },
  { q: ['Read three whole marks and print the average with two decimals. Do it with one cast only.', 'Nhập ba điểm nguyên, in trung bình với hai chữ số thập phân. Chỉ dùng một phép ép kiểu.'], g: ['Cast the sum, not the result of the division.', 'Ép kiểu cái tổng, đừng ép kết quả của phép chia.'], s: x.run('32-bt3', R`
#include <stdio.h>

int main(void) {
    int a, b, c;
    printf("Marks: ");
    scanf("%d %d %d", &a, &b, &c);
    printf("%.2f\n", (double)(a + b + c) / 3);
    return 0;
}
`, { nhap: ['7 8 8'] }) },
  { q: ['Round a real price such as 12499.6 to the nearest whole number without using `math.h`.', 'Làm tròn một giá tiền thực như 12499.6 tới số nguyên gần nhất mà không dùng `math.h`.'], s: x.run('32-bt4', R`
#include <stdio.h>

int main(void) {
    double price;
    printf("Price: ");
    scanf("%lf", &price);
    printf("%d\n", (int)(price + 0.5));
    return 0;
}
`, { nhap: ['12499.6'] }) },
)}
${x.may()}
`}));
