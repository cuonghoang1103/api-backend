/** PRF192 · phần đọc viết tay cho bài 4.1, 4.2 và Workshop 1 (27/12/2026). */
import { bai, R } from './_c.mjs';

export const b41 = bai((x, t) => ({
  mt: x.mt(
    ['turn a rule in words into `if`, `else if`, `else`', 'đổi một quy định bằng lời thành `if`, `else if`, `else`'],
    ['put the conditions in the right order', 'xếp các điều kiện đúng thứ tự'],
    ['write a `switch` and decide when it is better than `if`', 'viết được `switch` và biết khi nào nó tiện hơn `if`'],
    ['find an extra `;`, a missing `break` and a missing brace', 'tìm ra dấu `;` thừa, chữ `break` thiếu và ngoặc nhọn thiếu'],
  ),
  than: `
${x.h('How the machine walks through a chain', 'Máy đi qua chuỗi điều kiện thế nào')}
${x.p('An `else if` chain is like a row of doors. The program tries them from top to bottom, enters the **first** door that opens, and ignores all the others. That is why order matters.', 'Chuỗi `else if` giống một dãy cửa. Chương trình thử từ trên xuống, vào cánh cửa **đầu tiên** mở được, rồi bỏ qua mọi cửa còn lại. Vì vậy thứ tự rất quan trọng.')}
${x.run('41-xep', R`
#include <stdio.h>

int main(void) {
    double mark;
    printf("Mark: ");
    scanf("%lf", &mark);
    if (mark < 0 || mark > 10) {
        printf("Invalid\n");
    } else if (mark >= 8) {
        printf("Excellent\n");
    } else if (mark >= 6.5) {
        printf("Good\n");
    } else if (mark >= 5) {
        printf("Average\n");
    } else {
        printf("Weak\n");
    }
    return 0;
}
`, { nhap: ['7'] })}
${x.p('Trace with mark = 7:', 'Chạy tay với mark = 7:')}
${x.tb([['Line', 'Dòng'], ['Question', 'Câu hỏi'], ['Answer', 'Trả lời'], ['Next', 'Đi đâu']], [
  ['7', '7 < 0 || 7 > 10', ['false', 'sai'], ['try line 9', 'thử dòng 9']],
  ['9', '7 >= 8', ['false', 'sai'], ['try line 11', 'thử dòng 11']],
  ['11', '7 >= 6.5', ['**true**', '**đúng**'], ['print "Good", then jump past the whole chain', 'in "Good", rồi nhảy qua hết cả chuỗi']],
  ['13', ['not asked', 'không hỏi tới'], '', ''],
])}
${x.p('7 is also ≥ 5, but that door is never tried. If you wrote `mark >= 5` first, a mark of 9 would be "Average".', '7 cũng ≥ 5, nhưng cánh cửa đó không được thử. Nếu bạn viết `mark >= 5` lên đầu thì điểm 9 sẽ ra "Average".')}
${x.p('**`else if` or several `if`?** Use `else if` when only one answer is possible. Use separate `if` when several things can be true at the same time, for example "is even" and "is positive".', '**Dùng `else if` hay nhiều `if` rời?** Dùng `else if` khi chỉ có một đáp án. Dùng các `if` rời khi nhiều điều có thể cùng đúng, ví dụ "là số chẵn" và "là số dương".')}
${x.h('switch: choosing by an exact value', 'switch: chọn theo đúng một giá trị')}
${x.run('41-switch', R`
#include <stdio.h>

int main(void) {
    int month;
    printf("Month: ");
    scanf("%d", &month);
    switch (month) {
        case 2:
            printf("28 or 29 days\n");
            break;
        case 4: case 6: case 9: case 11:
            printf("30 days\n");
            break;
        default:
            if (month >= 1 && month <= 12) printf("31 days\n");
            else printf("No such month\n");
    }
    return 0;
}
`, { nhap: ['9'] })}
${x.p('`switch` jumps straight to the matching `case` and runs until it meets a `break`. On line 11, four labels share one answer: they "fall through" (rơi xuống) into the same lines on purpose.', '`switch` nhảy thẳng tới `case` khớp rồi chạy cho tới khi gặp `break`. Ở dòng 11, bốn nhãn dùng chung một câu trả lời: chúng cố ý "rơi xuống" (fall through) cùng một đoạn.')}
${x.tb([['', ''], '`if`', '`switch`'], [
  [['Test', 'Kiểm tra'], ['any condition: ranges, `&&`, real numbers', 'mọi điều kiện: khoảng, `&&`, số thực'], ['equality with one whole number or one character', 'bằng đúng một số nguyên hoặc một ký tự']],
  [['Good for', 'Hợp với'], ['marks, prices, limits', 'điểm số, giá tiền, giới hạn'], ['menus, days, letters like `\'y\'`', 'menu, ngày trong tuần, chữ cái như `\'y\'`']],
])}
${x.loi()}
${x.p('**A `;` right after `if (…)`.** The `;` is an empty statement, and the `if` controls only that. The block below it always runs.', '**Dấu `;` ngay sau `if (…)`.** Dấu `;` là một câu lệnh rỗng, và `if` chỉ điều khiển đúng câu đó. Khối bên dưới luôn chạy.')}
${x.err('41-cham', R`
#include <stdio.h>

int main(void) {
    int mark = 3;
    if (mark >= 5);
    {
        printf("Passed\n");
    }
    return 0;
}
`, { chay: true })}
${x.p('**Two statements, no braces.** Without `{ }`, the `if` controls one statement only. Indentation (thụt lề) means nothing to the compiler.', '**Hai câu lệnh mà không có ngoặc nhọn.** Không có `{ }` thì `if` chỉ điều khiển một câu. Thụt lề (indentation) không có ý nghĩa gì với trình biên dịch.')}
${x.err('41-ngoac', R`
#include <stdio.h>

int main(void) {
    int mark = 3;
    if (mark >= 5)
        printf("Passed\n");
        printf("Well done\n");
    return 0;
}
`, { chay: true })}
${x.p('**Missing `break`.** The program enters `case 1` and keeps going down. The flags `-Wall -Wextra` do **not** report it here; you have to find it yourself.', '**Thiếu `break`.** Chương trình vào `case 1` rồi chạy tiếp xuống dưới. Cờ `-Wall -Wextra` ở đây **không** báo gì; bạn phải tự tìm ra.')}
${x.run('41-break', R`
#include <stdio.h>

int main(void) {
    int choice = 1;
    switch (choice) {
        case 1: printf("Coffee\n");
        case 2: printf("Tea\n");
        default: printf("Nothing\n");
    }
    return 0;
}
`)}
${x.p('**An `else` attached to the wrong `if`.** `else` always belongs to the nearest `if` above it that has none. Using `{ }` every time removes the doubt.', '**`else` gắn nhầm `if`.** `else` luôn thuộc về `if` gần nhất phía trên mà chưa có `else`. Lúc nào cũng viết `{ }` thì không còn nghi ngờ nữa.')}
${x.bt(
  { q: ['Read a whole number and print `even` or `odd`.', 'Nhập một số nguyên, in `even` (chẵn) hoặc `odd` (lẻ).'], g: ['Use `% 2`.', 'Dùng `% 2`.'], s: x.run('41-bt1', R`
#include <stdio.h>

int main(void) {
    int n;
    printf("n = ");
    scanf("%d", &n);
    if (n % 2 == 0) {
        printf("even\n");
    } else {
        printf("odd\n");
    }
    return 0;
}
`, { nhap: ['-7'] }) },
  { q: ['Read three numbers and print the largest.', 'Nhập ba số, in số lớn nhất.'], g: ['Start with `max = a`. Then ask about `b`, then about `c`, with two separate `if`.', 'Bắt đầu với `max = a`. Rồi hỏi về `b`, sau đó hỏi về `c`, bằng hai `if` rời.'], s: x.run('41-bt2', R`
#include <stdio.h>

int main(void) {
    int a, b, c;
    printf("Three numbers: ");
    scanf("%d %d %d", &a, &b, &c);
    int max = a;
    if (b > max) max = b;
    if (c > max) max = c;
    printf("Largest: %d\n", max);
    return 0;
}
`, { nhap: ['4 9 2'] }) },
  { q: ['Read `a op b`, for example `6 * 7`, and print the result. Use `switch` on the sign and refuse to divide by 0.', 'Nhập `a dấu b`, ví dụ `6 * 7`, rồi in kết quả. Dùng `switch` theo dấu và không cho chia cho 0.'], g: ['`scanf("%lf %c %lf", …)`.', '`scanf("%lf %c %lf", …)`.'], s: x.run('41-bt3', R`
#include <stdio.h>

int main(void) {
    double a, b;
    char op;
    printf("> ");
    scanf("%lf %c %lf", &a, &op, &b);
    switch (op) {
        case '+': printf("%.2f\n", a + b); break;
        case '-': printf("%.2f\n", a - b); break;
        case '*': printf("%.2f\n", a * b); break;
        case '/':
            if (b == 0) printf("Cannot divide by zero\n");
            else printf("%.2f\n", a / b);
            break;
        default: printf("Unknown operator\n");
    }
    return 0;
}
`, { nhap: ['5 / 0'] }) },
  { q: ['Read three sides. Say if they form a triangle; if so, say whether it is equilateral (đều), isosceles (cân) or scalene (thường).', 'Nhập ba cạnh. Cho biết có tạo thành tam giác không; nếu có thì là tam giác đều (equilateral), cân (isosceles) hay thường (scalene).'], g: ['First door: not a triangle, when one side ≥ the sum of the other two. Then all equal, then two equal.', 'Cửa đầu tiên: không phải tam giác, khi một cạnh ≥ tổng hai cạnh kia. Rồi tới ba cạnh bằng nhau, rồi hai cạnh bằng nhau.'], s: x.run('41-bt4', R`
#include <stdio.h>

int main(void) {
    int a, b, c;
    printf("Sides: ");
    scanf("%d %d %d", &a, &b, &c);
    if (a + b <= c || a + c <= b || b + c <= a) {
        printf("Not a triangle\n");
    } else if (a == b && b == c) {
        printf("Equilateral\n");
    } else if (a == b || b == c || a == c) {
        printf("Isosceles\n");
    } else {
        printf("Scalene\n");
    }
    return 0;
}
`, { nhap: ['5 5 8'] }) },
)}
${x.may()}
`}));

export const b42 = bai((x, t) => ({
  mt: x.mt(
    ['choose between `for`, `while` and `do-while`', 'chọn được giữa `for`, `while` và `do-while`'],
    ['trace a loop with a table and count how many times it runs', 'lập bảng chạy tay một vòng lặp và đếm số lần lặp'],
    ['use the three classic patterns: count, sum, find the largest', 'dùng ba mẫu quen thuộc: đếm, cộng dồn, tìm lớn nhất'],
    ['read input again until it is valid', 'bắt nhập lại cho tới khi dữ liệu hợp lệ'],
  ),
  than: `
${x.h('The same job, three ways', 'Cùng một việc, ba cách viết')}
${x.tb([['Loop', 'Vòng lặp'], ['Use it when', 'Dùng khi'], ['Smallest number of runs', 'Số lần chạy ít nhất']], [
  ['`for`', ['you know how many times: 10 students, days 1 to 31', 'biết trước số lần: 10 sinh viên, ngày 1 đến 31'], '0'],
  ['`while`', ['you know only when to stop: until the number becomes 0', 'chỉ biết khi nào dừng: tới khi số đó bằng 0'], '0'],
  ['`do-while`', ['the body must run once before you can decide: menus, asking again', 'phải làm một lần rồi mới quyết định được: menu, bắt nhập lại'], '1'],
])}
${x.h('Traced example: adding 1 + 2 + … + n', 'Ví dụ chạy tay: cộng 1 + 2 + … + n')}
${x.run('42-tong', R`
#include <stdio.h>

int main(void) {
    int n = 4;
    int sum = 0;
    for (int i = 1; i <= n; i++) {
        sum = sum + i;
    }
    printf("sum = %d\n", sum);
    return 0;
}
`)}
${x.tb([['Turn', 'Lượt'], 'i', '`i <= 4`', ['sum before', 'sum trước'], ['sum after', 'sum sau']], [
  ['1', '1', ['true', 'đúng'], '0', '1'], ['2', '2', ['true', 'đúng'], '1', '3'], ['3', '3', ['true', 'đúng'], '3', '6'], ['4', '4', ['true', 'đúng'], '6', '10'], ['–', '5', ['**false**: leave', '**sai**: thoát'], '10', ''],
])}
${x.p('Two things to notice. The condition is tested 5 times, the body runs 4 times. And `sum` must start at 0, before the loop. A variable that grows like this is an **accumulator** (biến tích luỹ).', 'Có hai điều cần để ý. Điều kiện được xét 5 lần, còn thân vòng lặp chạy 4 lần. Và `sum` phải bắt đầu từ 0, đặt trước vòng lặp. Biến lớn dần như thế gọi là **biến tích luỹ** (accumulator).')}
${x.h('while: when you do not know the count', 'while: khi không biết trước số lần')}
${x.run('42-chuso', R`
#include <stdio.h>

int main(void) {
    int n = 5038;
    int digits = 0, sum = 0;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
        digits++;
    }
    printf("digits = %d, sum = %d\n", digits, sum);
    return 0;
}
`)}
${x.tb([['Turn', 'Lượt'], ['n at the start', 'n lúc đầu'], '`n % 10`', 'sum', ['n at the end', 'n lúc cuối'], 'digits'], [['1', '5038', '8', '8', '503', '1'], ['2', '503', '3', '11', '50', '2'], ['3', '50', '0', '11', '5', '3'], ['4', '5', '5', '16', '0', '4']])}
${x.p('Every turn makes `n` smaller, so the condition `n > 0` must become false. Always look for that line in a `while`: which statement brings us closer to the end?', 'Mỗi lượt đều làm `n` nhỏ đi, nên điều kiện `n > 0` chắc chắn sẽ thành sai. Với `while`, luôn tìm câu lệnh đó: dòng nào đưa ta tới gần điểm dừng hơn?')}
${x.h('do-while: ask again until it is right', 'do-while: hỏi lại tới khi đúng')}
${x.run('42-hoi', R`
#include <stdio.h>

int main(void) {
    double mark;
    do {
        printf("Mark (0-10): ");
        scanf("%lf", &mark);
        if (mark < 0 || mark > 10) printf("Out of range, try again.\n");
    } while (mark < 0 || mark > 10);
    printf("Saved %.1f\n", mark);
    return 0;
}
`, { nhap: ['85', '-1', '8.5'] })}
${x.p('Note the `;` after `while (…)` here. This is the only loop that needs one.', 'Để ý dấu `;` sau `while (…)` ở đây. Đây là loại vòng lặp duy nhất cần dấu đó.')}
${x.h('Loops inside loops', 'Vòng lặp lồng nhau')}
${x.run('42-long', R`
#include <stdio.h>

int main(void) {
    for (int row = 1; row <= 4; row++) {
        for (int col = 1; col <= row; col++) {
            printf("* ");
        }
        printf("\n");
    }
    return 0;
}
`)}
${x.p('For each value of `row`, the inner loop starts again from 1. Rows 1, 2, 3, 4 print 1, 2, 3, 4 stars: 10 stars in all.', 'Với mỗi giá trị của `row`, vòng trong bắt đầu lại từ 1. Hàng 1, 2, 3, 4 in 1, 2, 3, 4 dấu sao: tổng cộng 10 dấu.')}
${x.loi()}
${x.p('**Endless loop (lặp vô hạn).** `n` never changes, so the condition is true forever.', '**Lặp vô hạn (endless loop).** `n` không bao giờ đổi, nên điều kiện đúng mãi.')}
${x.run('42-vohan', R`
#include <stdio.h>

int main(void) {
    volatile int n = 8;
    while (n > 1) {
        printf("%d\n", n);
    }
    return 0;
}
`, { dong: 4 })}
${x.p('(`volatile` is only here so that the compiler keeps the loop as written. You do not need it in your exercises.)', '(`volatile` có mặt ở đây chỉ để trình biên dịch giữ nguyên vòng lặp. Trong bài tập bạn không cần dùng tới nó.)')}
${x.p('**One turn too many or too few (off-by-one).** `for (int i = 0; i <= 5; i++)` runs 6 times, not 5. Check the first and the last value of `i` on paper.', '**Thừa hoặc thiếu một lượt (off-by-one).** `for (int i = 0; i <= 5; i++)` chạy 6 lần, không phải 5. Hãy kiểm trên giấy giá trị đầu và giá trị cuối của `i`.')}
${x.p('**A `;` after `for (…)`.** The loop turns over an empty statement, then the block runs once.', '**Dấu `;` sau `for (…)`.** Vòng lặp quay trên một câu lệnh rỗng, sau đó khối lệnh chỉ chạy một lần.')}
${x.err('42-cham', R`
#include <stdio.h>

int main(void) {
    int i;
    for (i = 1; i <= 3; i++);
    {
        printf("i = %d\n", i);
    }
    return 0;
}
`, { chay: true })}
${x.bt(
  { q: ['Print the numbers from 10 down to 1 on one line.', 'In các số từ 10 về 1 trên một dòng.'], g: ['Start at 10, test `i >= 1`, use `i--`.', 'Bắt đầu từ 10, điều kiện `i >= 1`, dùng `i--`.'], s: x.run('42-bt1', R`
#include <stdio.h>

int main(void) {
    for (int i = 10; i >= 1; i--) {
        printf("%d ", i);
    }
    printf("\n");
    return 0;
}
`) },
  { q: ['Print the multiplication table of a number typed by the user (1 to 10).', 'In bảng cửu chương của một số do người dùng nhập (nhân từ 1 đến 10).'] , g: ['`printf("%d x %2d = %3d\\n", n, i, n * i);` keeps the columns straight.', '`printf("%d x %2d = %3d\\n", n, i, n * i);` giúp các cột thẳng hàng.'] },
  { q: ['Read numbers until the user types 0. Print how many there were and the largest.', 'Nhập các số tới khi gõ 0. In ra có bao nhiêu số và số lớn nhất.'], g: ['Read the first number before the loop and use it as the first `max`.', 'Đọc số đầu tiên trước vòng lặp và lấy nó làm `max` ban đầu.'], s: x.run('42-bt3', R`
#include <stdio.h>

int main(void) {
    int n, count = 0;
    scanf("%d", &n);
    int max = n;
    while (n != 0) {
        count++;
        if (n > max) max = n;
        scanf("%d", &n);
    }
    if (count == 0) printf("No numbers\n");
    else printf("count = %d, max = %d\n", count, max);
    return 0;
}
`, { nhap: ['-5', '-2', '-9', '0'] }) },
  { q: ['Read `n` and say whether it is a prime number (số nguyên tố).', 'Nhập `n`, cho biết nó có phải số nguyên tố (prime) không.'], g: ['Try every `i` from 2 while `i * i <= n`. If one divides `n`, set a flag (biến cờ) and `break`.', 'Thử mọi `i` từ 2 khi còn `i * i <= n`. Nếu có số chia hết `n` thì đổi một biến cờ (flag) rồi `break`.'], s: x.run('42-bt4', R`
#include <stdio.h>

int main(void) {
    int n;
    printf("n = ");
    scanf("%d", &n);
    int prime = n >= 2;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            prime = 0;
            break;
        }
    }
    printf("%s\n", prime ? "prime" : "not prime");
    return 0;
}
`, { nhap: ['91'] }) },
)}
${x.may()}
`}));

export const ws1 = bai((x, t) => ({
  mt: x.mt(
    ['write a small program from an empty file, one part at a time', 'viết một chương trình nhỏ từ tệp trống, làm từng phần một'],
    ['protect the program from bad input', 'bảo vệ chương trình trước dữ liệu sai'],
    ['compare your output with an expected run', 'so kết quả của mình với một lần chạy mẫu'],
  ),
  than: `
${x.h('What the finished program must do', 'Chương trình hoàn chỉnh phải làm được gì')}
${x.tb([['Part', 'Phần'], ['Input', 'Đầu vào'], ['Output', 'Đầu ra'], ['Special case', 'Trường hợp đặc biệt']], [
  ['A', ['two real numbers', 'hai số thực'], ['sum, difference, product, quotient', 'tổng, hiệu, tích, thương'], ['the second number is 0', 'số thứ hai bằng 0']],
  ['B', ['one mark', 'một điểm số'], ['the grade in words', 'xếp loại bằng chữ'], ['below 0 or above 10', 'dưới 0 hoặc trên 10']],
  ['C', ['a whole number n', 'số nguyên n'], ['even numbers from 1 to n, and their sum', 'các số chẵn từ 1 đến n và tổng của chúng'], ['n smaller than 2: there are none', 'n nhỏ hơn 2: không có số nào']],
])}
${x.h('Plan', 'Kế hoạch từng bước')}
${x.ol(
  ['Make three files, one per part. Small programs are easier to check. You can join them at the end.', 'Tạo ba tệp, mỗi phần một tệp. Chương trình nhỏ dễ kiểm tra hơn. Cuối cùng ghép lại cũng được.'],
  ['**Part A.** Read two `double` with `%lf`. Print the first three results. Compile and run now, before the division.', '**Phần A.** Đọc hai `double` bằng `%lf`. In ba kết quả đầu. Biên dịch và chạy ngay, chưa cần phép chia.'],
  ['Add the division inside `if (b != 0)`. The `else` prints a message.', 'Thêm phép chia trong `if (b != 0)`. Nhánh `else` in lời báo.'],
  ['**Part B.** First door: the invalid marks. Then ≥ 8, ≥ 6.5, ≥ 5, else. Go from high to low (lesson 4.1).', '**Phần B.** Cửa đầu tiên: điểm không hợp lệ. Rồi tới ≥ 8, ≥ 6.5, ≥ 5, còn lại. Đi từ cao xuống thấp (bài 4.1).'],
  ['**Part C.** Loop `i = 2; i <= n; i += 2`. Print `i` and add it to `sum`. `sum` starts at 0.', '**Phần C.** Vòng lặp `i = 2; i <= n; i += 2`. In `i` và cộng vào `sum`. `sum` bắt đầu từ 0.'],
  ['Test every row of the table at the end of this page.', 'Thử đủ mọi hàng của bảng kiểm thử cuối trang.'],
)}
${x.h('Expected run: all three parts joined', 'Lần chạy mẫu: ghép cả ba phần')}
${x.p('Try to write it yourself before you open the solution. This is what the screen should look like.', 'Hãy tự viết trước khi mở lời giải. Màn hình của bạn nên trông giống như sau.')}
<details><summary>${t('Full solution and its real output', 'Lời giải đầy đủ và kết quả chạy thật')}</summary>
${x.run('ws1', R`
#include <stdio.h>

int main(void) {
    double a, b;
    printf("Two numbers: ");
    scanf("%lf %lf", &a, &b);
    printf("Sum: %.2f\n", a + b);
    printf("Difference: %.2f\n", a - b);
    printf("Product: %.2f\n", a * b);
    if (b != 0) {
        printf("Quotient: %.2f\n", a / b);
    } else {
        printf("Quotient: cannot divide by zero\n");
    }

    double mark;
    printf("Mark: ");
    scanf("%lf", &mark);
    if (mark < 0 || mark > 10) printf("Invalid mark\n");
    else if (mark >= 8) printf("Gioi\n");
    else if (mark >= 6.5) printf("Kha\n");
    else if (mark >= 5) printf("Trung binh\n");
    else printf("Yeu\n");

    int n, sum = 0;
    printf("n = ");
    scanf("%d", &n);
    printf("Even numbers:");
    for (int i = 2; i <= n; i += 2) {
        printf(" %d", i);
        sum += i;
    }
    printf("\nSum of even numbers: %d\n", sum);
    return 0;
}
`, { nhap: ['7.5 0', '6.5', '11'] })}
</details>
${x.p('For the input `7.5 0`, then `6.5`, then `11`, a correct program prints: sum 7.50, difference 7.50, product 0.00, the message about zero, "Kha", then `2 4 6 8 10` and the sum 30.', 'Với dữ liệu `7.5 0`, rồi `6.5`, rồi `11`, chương trình đúng sẽ in: tổng 7.50, hiệu 7.50, tích 0.00, lời báo về số 0, "Kha", rồi `2 4 6 8 10` và tổng 30.')}
${x.p('Trace of part C with n = 11:', 'Chạy tay phần C với n = 11:')}
${x.tb(['i', '`i <= 11`', 'sum'], [['2', ['true', 'đúng'], '2'], ['4', ['true', 'đúng'], '6'], ['6', ['true', 'đúng'], '12'], ['8', ['true', 'đúng'], '20'], ['10', ['true', 'đúng'], '30'], ['12', ['false: stop', 'sai: dừng'], '30']])}
${x.loi()}
${x.ul(
  ['The quotient prints `inf`. You divided real numbers by 0 without testing. With `double` the program does not crash; it prints `inf` (infinity). The check is still required.', 'Thương in ra `inf`. Bạn chia số thực cho 0 mà không kiểm tra. Với `double` chương trình không dừng đột ngột; nó in `inf` (vô cực). Vẫn phải kiểm tra.'],
  ['Every mark is "Trung binh". Your chain starts with `mark >= 5`.', 'Điểm nào cũng ra "Trung binh". Chuỗi điều kiện của bạn bắt đầu bằng `mark >= 5`.'],
  ['The sum is a strange large number. `sum` was not set to 0. The compiler tells you: `variable \'sum\' is uninitialized when used here`.', 'Tổng là một số lạ rất lớn. `sum` chưa được gán 0. Trình biên dịch có nhắc: `variable \'sum\' is uninitialized when used here`.'],
  ['The numbers read are nonsense. You used `%f` for a `double` in `scanf`.', 'Số đọc vào bị vô nghĩa. Bạn dùng `%f` cho `double` trong `scanf`.'],
)}
${x.h('Tests to run before you hand in', 'Bảng kiểm thử trước khi nộp')}
${x.tb([['Part', 'Phần'], ['Type', 'Gõ'], ['Expected', 'Mong đợi']], [
  ['A', '`8 2`', '10.00, 6.00, 16.00, 4.00'], ['A', '`5 0`', ['message, no crash', 'có lời báo, không dừng đột ngột']], ['B', '`8`, `6.5`, `5`, `4.9`', 'Gioi, Kha, Trung binh, Yeu'], ['B', '`-1`, `10.5`', 'Invalid mark'], ['C', '`10`', '2 4 6 8 10, 30'], ['C', '`1`', ['no number, sum 0', 'không có số nào, tổng 0']],
])}
${x.bt(
  { q: ['Make part B ask again until the mark is between 0 and 10.', 'Sửa phần B để hỏi lại tới khi điểm nằm trong khoảng 0–10.'], g: ['The `do-while` from lesson 4.2.', 'Vòng `do-while` ở bài 4.2.'] },
  { q: ['In part C, also print how many even numbers there are and their average.', 'Ở phần C, in thêm có bao nhiêu số chẵn và trung bình cộng của chúng.'], g: ['Count them in the loop. What happens to the average when the count is 0?', 'Đếm ngay trong vòng lặp. Khi số lượng bằng 0 thì trung bình ra sao?'] },
  { q: ['Join the parts with a menu: 1, 2, 3 to choose a part, 0 to leave.', 'Ghép các phần bằng một menu: 1, 2, 3 để chọn phần, 0 để thoát.'], g: ['A `do-while` around a `switch`. You will build this properly in Workshop 2.', 'Một `do-while` bao quanh một `switch`. Bạn sẽ làm việc này bài bản ở Workshop 2.'] },
)}
${x.may()}
`}));
