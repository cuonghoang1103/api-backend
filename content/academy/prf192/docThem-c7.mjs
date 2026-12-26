/** PRF192 · phần đọc viết tay cho bài 7.1, 7.2 (27/12/2026). */
import { bai, R } from './_c.mjs';

export const b71 = bai((x, t) => ({
  mt: x.mt(
    ['make random numbers in any range you want', 'tạo số ngẫu nhiên trong khoảng bất kỳ'],
    ['explain what `srand` changes and call it exactly once', 'giải thích `srand` làm thay đổi gì và gọi nó đúng một lần'],
    ['turn text into a number with `atoi`, and know its weak point', 'đổi chữ thành số bằng `atoi`, và biết điểm yếu của nó'],
    ['measure time and print today\'s date', 'đo thời gian và in ngày hôm nay'],
  ),
  than: `
${x.h('Random numbers are computed', 'Số ngẫu nhiên thật ra được tính ra')}
${x.p('`rand()` does not throw a dice. It starts from a number called the **seed** (hạt giống) and computes the next one with a fixed formula. Same seed, same list. `srand(seed)` sets the starting point. Using the time as seed gives a different start at each run. The numbers are called **pseudo-random** (giả ngẫu nhiên).', '`rand()` không hề tung xúc xắc. Nó bắt đầu từ một con số gọi là **hạt giống** (seed) rồi tính ra số tiếp theo bằng một công thức cố định. Cùng hạt giống thì cùng một dãy. `srand(seed)` đặt điểm bắt đầu. Lấy thời gian làm hạt giống thì mỗi lần chạy có điểm bắt đầu khác. Vì vậy gọi là số **giả ngẫu nhiên** (pseudo-random).')}
${x.run('71-seed', R`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    srand(7);
    printf("%d %d %d\n", rand() % 6 + 1, rand() % 6 + 1, rand() % 6 + 1);
    srand(7);
    printf("%d %d %d\n", rand() % 6 + 1, rand() % 6 + 1, rand() % 6 + 1);
    return 0;
}
`)}
${x.p('Two identical lines, because the seed is the same. On another system the numbers may be different from these, but the two lines will still match each other. A fixed seed is useful while you hunt a bug.', 'Hai dòng giống hệt vì cùng hạt giống. Trên hệ thống khác, các số có thể khác ở đây, nhưng hai dòng vẫn giống nhau. Hạt giống cố định rất tiện khi đang tìm lỗi.')}
${x.h('Any range from a to b', 'Khoảng bất kỳ từ a đến b')}
${x.p('The formula: `rand() % (b - a + 1) + a`. For 10 to 15:', 'Công thức: `rand() % (b - a + 1) + a`. Với khoảng 10 đến 15:')}
${x.tb([['Step', 'Bước'], ['Value', 'Giá trị'], ['Why', 'Vì sao']], [
  ['b − a + 1', '15 − 10 + 1 = 6', ['there are 6 numbers: 10, 11, 12, 13, 14, 15', 'có 6 số: 10, 11, 12, 13, 14, 15']],
  ['`rand() % 6`', '0 … 5', ['a remainder is always smaller than the divisor', 'số dư luôn nhỏ hơn số chia']],
  ['`+ 10`', '10 … 15', ['moves the range up', 'dời khoảng lên']],
])}
${x.run('71-xx', R`
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int randomBetween(int a, int b) {
    return rand() % (b - a + 1) + a;
}

int main(void) {
    srand((unsigned)time(NULL));     // once, at the start ||| một lần, ở đầu chương trình
    int count[7] = {0};
    for (int i = 0; i < 6000; i++) {
        count[randomBetween(1, 6)]++;
    }
    for (int face = 1; face <= 6; face++) {
        printf("%d: %d\n", face, count[face]);
    }
    return 0;
}
`)}
${x.p('6000 throws, about 1000 of each face. Your numbers will differ at each run.', '6000 lần tung, mỗi mặt khoảng 1000 lần. Số của bạn sẽ khác, và mỗi lần chạy lại khác.')}
${x.h('Text to number', 'Đổi chữ thành số')}
${x.run('71-atoi', R`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    printf("%d\n", atoi("250"));
    printf("%d\n", atoi("12abc"));
    printf("%d\n", atoi("abc"));

    char *end;
    long v = strtol("12abc", &end, 10);
    printf("value %ld, stopped at \"%s\"\n", v, end);
    return 0;
}
`)}
${x.p('`atoi` gives 0 both for "0" and for "abc", so you cannot see a bad input. `strtol` also tells you where it stopped. If it stopped at the end of the text, the whole text was a number.', '`atoi` cho 0 với cả "0" lẫn "abc", nên bạn không biết được dữ liệu có sai hay không. `strtol` cho biết thêm nó dừng ở đâu. Nếu nó dừng ở cuối chuỗi thì cả chuỗi là một con số.')}
${x.h('Dates and measuring', 'Ngày tháng và đo thời gian')}
${x.run('71-gio', R`
#include <stdio.h>
#include <time.h>

int main(void) {
    time_t now = time(NULL);
    struct tm *d = localtime(&now);
    printf("%02d/%02d/%d\n", d->tm_mday, d->tm_mon + 1, d->tm_year + 1900);

    clock_t start = clock();
    volatile long sum = 0;
    for (long i = 0; i < 50000000; i++) sum += i;
    double seconds = (double)(clock() - start) / CLOCKS_PER_SEC;
    printf("the loop took %.2f s\n", seconds);
    return 0;
}
`)}
${x.p('`time(NULL)` is the number of seconds since 1 January 1970. `localtime` splits it into day, month, year. Months count from 0 and years from 1900, so you add 1 and 1900. The loop time depends on the machine.', '`time(NULL)` là số giây tính từ ngày 1/1/1970. `localtime` tách nó thành ngày, tháng, năm. Tháng đếm từ 0 và năm đếm từ 1900, nên phải cộng 1 và 1900. Thời gian của vòng lặp tuỳ từng máy.')}
${x.loi()}
${x.p('**Calling `srand` inside the loop.** The time changes only once per second, so the seed is the same each time round and you get one number repeated.', '**Gọi `srand` trong vòng lặp.** Thời gian mỗi giây mới đổi một lần, nên lượt nào cũng cùng hạt giống và bạn nhận về một số lặp lại.')}
${x.run('71-lap', R`
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int main(void) {
    for (int i = 0; i < 5; i++) {
        srand((unsigned)time(NULL));
        printf("%d ", rand() % 100);
    }
    printf("\n");
    return 0;
}
`)}
${x.p('**`rand() % 6` for a dice** gives 0 to 5. You forgot `+ 1`.', '**`rand() % 6` cho xúc xắc** cho 0 đến 5. Bạn quên `+ 1`.')}
${x.p('**No `#include <stdlib.h>`.** The compiler names the missing header: `include the header <stdlib.h>`.', '**Thiếu `#include <stdlib.h>`.** Trình biên dịch nói rõ tệp còn thiếu: `include the header <stdlib.h>`.')}
${x.bt(
  { q: ['Write the expressions for: a number 0–99, a number 1–10, a number 50–60, and a random capital letter.', 'Viết biểu thức cho: số từ 0–99, số từ 1–10, số từ 50–60, và một chữ cái hoa ngẫu nhiên.'], s: ['`rand() % 100`, `rand() % 10 + 1`, `rand() % 11 + 50`, `rand() % 26 + \'A\'`.', '`rand() % 100`, `rand() % 10 + 1`, `rand() % 11 + 50`, `rand() % 26 + \'A\'`.'] },
  { q: ['Throw two dice 10 times and print the sum of each throw.', 'Tung hai xúc xắc 10 lần, in tổng mỗi lần tung.'], g: ['Call `rand` twice. `rand() % 11 + 2` is not the same thing: a sum of 7 must be more frequent than 2.', 'Gọi `rand` hai lần. `rand() % 11 + 2` không giống vậy: tổng 7 phải hay gặp hơn tổng 2.'] },
  { q: ['Guessing game: the machine picks a number 1–100, the user guesses, the program answers "higher" or "lower".', 'Trò đoán số: máy chọn một số 1–100, người dùng đoán, chương trình trả lời "higher" (lớn hơn) hoặc "lower" (nhỏ hơn).'], g: ['A `do-while` that ends when the guess is right. Count the tries.', 'Một `do-while` kết thúc khi đoán đúng. Đếm số lần đoán.'], s: `<p>${t('The seed is fixed here so that the run can be repeated; on another system the secret number may differ. Use `time(NULL)` in the real game.', 'Ở đây hạt giống được cố định để chạy lại vẫn như cũ; trên hệ thống khác, số bí mật có thể khác. Khi chơi thật hãy dùng `time(NULL)`.')}</p>\n${x.run('71-doan', R`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    srand(2026);
    int secret = rand() % 100 + 1, guess, tries = 0;
    do {
        printf("Guess: ");
        scanf("%d", &guess);
        tries++;
        if (guess < secret) printf("higher\n");
        else if (guess > secret) printf("lower\n");
    } while (guess != secret);
    printf("Correct after %d tries\n", tries);
    return 0;
}
`, { nhap: ['50', '90', '83'] })}` },
  { q: ['Compute your age in years from your birth year and the year given by `localtime`.', 'Tính tuổi của bạn từ năm sinh và năm lấy từ `localtime`.'], g: ['`d->tm_year + 1900 - birthYear`.', '`d->tm_year + 1900 - birthYear`.'] },
)}
${x.may()}
`}));

export const b72 = bai((x, t) => ({
  mt: x.mt(
    ['use `sqrt`, `pow`, `fabs`, `ceil`, `floor`, `round`', 'dùng `sqrt`, `pow`, `fabs`, `ceil`, `floor`, `round`'],
    ['check and change single characters with `ctype.h`', 'kiểm tra và đổi từng ký tự bằng `ctype.h`'],
    ['print a table whose columns line up', 'in một bảng có các cột thẳng hàng'],
  ),
  than: `
${x.h('The functions you will use most', 'Các hàm toán hay dùng nhất')}
${x.run('72-math', R`
#include <stdio.h>
#include <math.h>

int main(void) {
    printf("sqrt(16)   = %.1f\n", sqrt(16));
    printf("pow(2, 10) = %.0f\n", pow(2, 10));
    printf("fabs(-2.7) = %.1f\n", fabs(-2.7));
    printf("ceil(4.1)  = %.0f, ceil(-4.1)  = %.0f\n", ceil(4.1), ceil(-4.1));
    printf("floor(4.9) = %.0f, floor(-4.9) = %.0f\n", floor(4.9), floor(-4.9));
    printf("round(4.5) = %.0f\n", round(4.5));
    return 0;
}
`)}
${x.p('All of them take and return a `double`, so print with `%f`, not `%d`. `ceil` (ceiling, trần) goes up to the next whole number, `floor` (sàn) goes down. With negative numbers "up" means towards zero: −4.1 becomes −4.', 'Tất cả đều nhận và trả về `double`, nên in bằng `%f`, không phải `%d`. `ceil` (trần) đi lên số nguyên kế tiếp, `floor` (sàn) đi xuống. Với số âm, "đi lên" là về phía 0: −4.1 thành −4.')}
${x.h('Traced example: the roots of a quadratic equation', 'Ví dụ chạy tay: giải phương trình bậc hai')}
${x.run('72-bac2', R`
#include <stdio.h>
#include <math.h>

int main(void) {
    double a, b, c;
    printf("a b c: ");
    scanf("%lf %lf %lf", &a, &b, &c);
    double delta = b * b - 4 * a * c;
    if (delta < 0) {
        printf("No real root\n");
    } else if (delta == 0) {
        printf("x = %.2f\n", -b / (2 * a));
    } else {
        printf("x1 = %.2f\n", (-b + sqrt(delta)) / (2 * a));
        printf("x2 = %.2f\n", (-b - sqrt(delta)) / (2 * a));
    }
    return 0;
}
`, { nhap: ['1 -5 6'] })}
${x.tb([['Quantity', 'Đại lượng'], ['Work', 'Cách tính'], ['Value', 'Giá trị']], [['delta', '(−5)² − 4 × 1 × 6 = 25 − 24', '1'], ['sqrt(delta)', '√1', '1'], ['x1', '(5 + 1) / 2', '3'], ['x2', '(5 − 1) / 2', '2']])}
${x.p('The test on `delta` comes before `sqrt`. The square root of a negative number gives `nan` ("not a number"), not an error. And `2 * a` needs its brackets: `/ 2 * a` would divide by 2 and then **multiply** by a.', 'Phải xét `delta` trước khi gọi `sqrt`. Căn của số âm cho ra `nan` ("not a number", không phải số) chứ không báo lỗi. Và `2 * a` phải có ngoặc: viết `/ 2 * a` là chia cho 2 rồi **nhân** với a.')}
${x.h('Characters with ctype.h', 'Xử lý ký tự bằng ctype.h')}
${x.run('72-ctype', R`
#include <stdio.h>
#include <ctype.h>

int main(void) {
    char text[] = "Room 12B";
    int letters = 0, digits = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        unsigned char c = (unsigned char)text[i];
        if (isalpha(c)) letters++;
        if (isdigit(c)) digits++;
        printf("%c", toupper(c));
    }
    printf("\nletters = %d, digits = %d\n", letters, digits);
    return 0;
}
`)}
${x.p('`isalpha` and `isdigit` answer yes (not 0) or no (0). `toupper` returns the capital letter and leaves other signs alone. It does **not** change the variable: to keep the result, write `c = toupper(c);`. The loop stops at `\'\\0\'`, the end mark of a string (lesson 9.1).', '`isalpha` và `isdigit` trả lời có (khác 0) hoặc không (0). `toupper` trả về chữ hoa và để nguyên các dấu khác. Nó **không** đổi biến: muốn giữ kết quả phải viết `c = toupper(c);`. Vòng lặp dừng ở `\'\\0\'`, dấu kết thúc chuỗi (bài 9.1).')}
${x.h('Straight columns', 'Cột thẳng hàng')}
${x.p('A format is built like this: `%`, then `-` for left (optional), then the width, then `.` and the number of decimals, then the type letter.', 'Một ký hiệu in gồm: `%`, rồi `-` nếu muốn căn trái, rồi độ rộng, rồi `.` và số chữ số thập phân, cuối cùng là chữ chỉ kiểu.')}
${x.run('72-bang', R`
#include <stdio.h>

int main(void) {
    printf("|%-10s|%5s|%8s|\n", "Item", "Qty", "Price");
    printf("|%-10s|%5d|%8.2f|\n", "Pen", 12, 3.5);
    printf("|%-10s|%5d|%8.2f|\n", "Notebook", 3, 12.25);
    printf("|%05d|%+d|%.3s|\n", 42, 42, "abcdef");
    return 0;
}
`)}
${x.tb([['Format', 'Ký hiệu'], ['Meaning', 'Ý nghĩa']], [
  ['`%-10s`', ['text, 10 places, pushed to the left', 'chuỗi, 10 ô, dồn sang trái']], ['`%5d`', ['whole number, 5 places, pushed to the right', 'số nguyên, 5 ô, dồn sang phải']], ['`%8.2f`', ['real number, 8 places in total, 2 of them after the point', 'số thực, tổng cộng 8 ô, 2 chữ số sau dấu chấm']], ['`%05d`', ['fill with zeros instead of spaces', 'lấp bằng số 0 thay cho dấu cách']], ['`%.3s`', ['at most 3 characters', 'nhiều nhất 3 ký tự']],
])}
${x.p('If a value is wider than the width, nothing is cut: the column just becomes wider.', 'Nếu giá trị dài hơn độ rộng thì không bị cắt: cột chỉ bị phình ra.')}
${x.loi()}
${x.p('**`abs` on a real number.** The compiler warns, and the result loses its fraction.', '**Dùng `abs` với số thực.** Trình biên dịch cảnh báo, và kết quả mất phần lẻ.')}
${x.err('72-abs', R`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    printf("%d\n", abs(-2.7));
    return 0;
}
`, { chay: true })}
${x.p('**Printing a `double` with `%d`.** The number shown has nothing to do with the real value.', '**In `double` bằng `%d`.** Số hiện ra không liên quan gì tới giá trị thật.')}
${x.err('72-fd', R`
#include <stdio.h>
#include <math.h>

int main(void) {
    printf("%d\n", sqrt(16));
    return 0;
}
`)}
${x.p('**`x^2` is not a power.** In C, `^` is the bit operator XOR: `5^2` is 7. Write `x * x` or `pow(x, 2)`.', '**`x^2` không phải luỹ thừa.** Trong C, `^` là toán tử bit XOR: `5^2` bằng 7. Hãy viết `x * x` hoặc `pow(x, 2)`.')}
${x.p('**Link error "undefined reference to `sqrt`".** With GCC on Linux you often have to add `-lm` at the end of the command. On this Mac it was not needed.', '**Lỗi liên kết "undefined reference to `sqrt`".** Với GCC trên Linux thường phải thêm `-lm` ở cuối lệnh. Trên máy Mac này thì không cần.')}
${x.bt(
  { q: ['Read the two short sides of a right triangle and print the long side with 2 decimals.', 'Nhập hai cạnh góc vuông, in cạnh huyền với 2 chữ số thập phân.'], g: ['`sqrt(a * a + b * b)`', '`sqrt(a * a + b * b)`'], s: x.run('72-bt1', R`
#include <stdio.h>
#include <math.h>

int main(void) {
    double a, b;
    printf("a b: ");
    scanf("%lf %lf", &a, &b);
    printf("c = %.2f\n", sqrt(a * a + b * b));
    return 0;
}
`, { nhap: ['3 4'] }) },
  { q: ['45 students travel in cars with 4 seats each. How many cars? Do it with `ceil`, then once more with whole numbers only.', '45 sinh viên đi xe 4 chỗ. Cần bao nhiêu xe? Làm bằng `ceil`, rồi làm lại chỉ bằng số nguyên.'], g: ['`ceil(45 / 4)` is wrong: 45 / 4 is already 11.', '`ceil(45 / 4)` là sai: 45 / 4 đã bằng 11 rồi.'], s: ['`ceil(45 / 4.0)` = 12. With whole numbers: `(45 + 4 - 1) / 4` = 12.', '`ceil(45 / 4.0)` = 12. Chỉ dùng số nguyên: `(45 + 4 - 1) / 4` = 12.'] },
  { q: ['Print a table of x, x², √x for x = 1 to 5 with straight columns.', 'In bảng x, x², √x với x từ 1 đến 5, các cột thẳng hàng.'], s: x.run('72-bt3', R`
#include <stdio.h>
#include <math.h>

int main(void) {
    printf("%3s %5s %7s\n", "x", "x*x", "sqrt");
    for (int x = 1; x <= 5; x++) {
        printf("%3d %5d %7.3f\n", x, x * x, sqrt(x));
    }
    return 0;
}
`) },
  { q: ['Read one character and say: capital letter, small letter, digit, or something else.', 'Nhập một ký tự, cho biết là chữ hoa, chữ thường, chữ số hay loại khác.'], g: ['`isupper`, `islower`, `isdigit`.', '`isupper`, `islower`, `isdigit`.'] },
)}
${x.may()}
`}));
