/** PRF192 · phần đọc viết tay cho bài N1.1, N1.2, N2.1, N3.1, N4.1 và Ôn tập cuối kỳ (27/12/2026). */
import { bai, R } from './_c.mjs';
const T = '\t';

export const n11 = bai((x, t) => ({
  mt: x.mt(
    ['read an error message from left to right and know what to do', 'đọc một thông báo lỗi từ trái sang phải và biết phải làm gì'],
    ['handle a long list of errors by fixing only the first', 'xử lý một danh sách lỗi dài bằng cách chỉ sửa lỗi đầu tiên'],
    ['find a logic error with `printf` in a few steps', 'tìm lỗi logic bằng `printf` qua vài bước'],
    ['turn on the tools that find errors for you', 'bật các công cụ tự tìm lỗi giúp bạn'],
  ),
  than: `
${x.h('One mistake, several messages', 'Một lỗi, nhiều thông báo')}
${x.p('Here one word is misspelled: `itn` instead of `int`.', 'Ở đây chỉ một chữ gõ sai: `itn` thay cho `int`.')}
${x.err('n11-chuoi', R`
#include <stdio.h>

int main(void) {
    itn total = 0;
    total = total + 5;
    printf("%d\n", total);
    return 0;
}
`)}
${x.p('Lines 5 and 6 are fine. They are reported only because `total` was never created. Fix line 4, compile again, and all of them disappear. Rule: **fix the first message, compile, repeat**.', 'Dòng 5 và 6 không sai. Chúng bị báo chỉ vì `total` chưa hề được tạo ra. Sửa dòng 4, biên dịch lại, tất cả biến mất. Quy tắc: **sửa thông báo đầu tiên, biên dịch, lặp lại**.')}
${x.tb([['Part of a message', 'Phần của thông báo'], ['Example', 'Ví dụ'], ['Use', 'Dùng để làm gì']], [
  [['file:line:column', 'tệp:dòng:cột'], '`main.c:4:5`', ['go there first; if it looks right, look one line above', 'tới đó trước; nếu trông vẫn đúng thì xem dòng ngay trên']],
  [['kind', 'loại'], '`error`, `warning`, `note`', ['error: no program. warning: a program, but read it. note: extra help', 'error: không có chương trình. warning: có chương trình, nhưng phải đọc. note: giải thích thêm']],
  [['sentence', 'câu mô tả'], '`use of undeclared identifier`', ['search for this text if you do not understand it', 'không hiểu thì lấy đúng câu này đi tìm']],
  [['picture', 'hình vẽ'], '`^`, `~~~`', ['the exact place', 'vị trí chính xác']],
])}
${x.h('Hunting a logic error, traced', 'Săn một lỗi logic, từng bước')}
${x.p('This function should give the average of the marks above 0. For 6, 0, 9 we expect 7.50.', 'Hàm này phải cho trung bình của các điểm lớn hơn 0. Với 6, 0, 9 ta mong đợi 7.50.')}
${x.run('n11-sai', R`
#include <stdio.h>

double average(const int a[], int n) {
    int sum = 0, count = 0;
    for (int i = 0; i < n; i++) {
        if (a[i] > 0) sum += a[i];
        count++;
    }
    return sum / count;
}

int main(void) {
    int a[] = {6, 0, 9};
    printf("%.2f\n", average(a, 3));
    return 0;
}
`)}
${x.p('It compiles without a warning and prints a wrong number. Do not stare at the code. **Ask a question that a printed value can answer**: are `sum` and `count` right after every turn?', 'Biên dịch không một cảnh báo mà in ra số sai. Đừng ngồi nhìn mã chằm chằm. **Hãy đặt một câu hỏi mà một giá trị in ra trả lời được**: sau mỗi lượt, `sum` và `count` có đúng không?')}
${x.run('n11-in', R`
#include <stdio.h>

double average(const int a[], int n) {
    int sum = 0, count = 0;
    for (int i = 0; i < n; i++) {
        if (a[i] > 0) sum += a[i];
        count++;
        fprintf(stderr, "DEBUG i=%d a=%d sum=%d count=%d\n", i, a[i], sum, count);
    }
    return sum / count;
}

int main(void) {
    int a[] = {6, 0, 9};
    printf("%.2f\n", average(a, 3));
    return 0;
}
`)}
${x.tb(['i', ['sum: printed / expected', 'sum: in ra / mong đợi'], ['count: printed / expected', 'count: in ra / mong đợi'], ['Verdict', 'Kết luận']], [['0', '6 / 6', '1 / 1', ''], ['1', '6 / 6', '**2 / 1**', ['first wrong value: `count++` is outside the `if`', 'giá trị sai đầu tiên: `count++` nằm ngoài `if`']], ['2', '15 / 15', '3 / 2', ['a consequence', 'hệ quả']]])}
${x.p('Put both statements inside `{ }`. Now count is 2, and the program prints 7.00: still wrong. There was a second error, `15 / 2` with whole numbers. Return `(double)sum / count` and you get 7.50. After each repair, test again: errors often come in pairs.', 'Đưa cả hai câu vào trong `{ }`. Giờ count là 2, và chương trình in 7.00: vẫn sai. Còn một lỗi thứ hai, `15 / 2` với số nguyên. Trả về `(double)sum / count` thì được 7.50. Sau mỗi lần sửa phải thử lại: lỗi hay đi theo cặp.')}
${x.p('`stderr` is a separate output for messages. It appears at once, and it keeps the debugging lines apart from the real result. Remove them when you have finished.', '`stderr` là luồng ra riêng dành cho thông báo. Nó hiện ngay, và tách các dòng gỡ lỗi khỏi kết quả thật. Xong việc thì xoá chúng đi.')}
${x.h('Let the tools work first', 'Để công cụ làm trước')}
${x.tb([['Tool', 'Công cụ'], ['How', 'Cách bật'], ['Finds', 'Tìm ra']], [
  [['warnings', 'cảnh báo'], '`-Wall -Wextra`', ['uninitialized variables, wrong formats, `=` in a condition', 'biến chưa khởi tạo, sai định dạng, `=` trong điều kiện']],
  [['sanitizers', 'sanitizer'], '`-fsanitize=address,undefined -g`', ['going outside an array, using freed memory, overflow', 'ra ngoài mảng, dùng vùng nhớ đã trả, tràn số']],
  [['debugger', 'trình gỡ lỗi (debugger)'], ['in the IDE: breakpoint, step, watch', 'trong IDE: đặt điểm dừng, chạy từng dòng, xem biến'], ['values at any line, without changing the code', 'giá trị ở bất kỳ dòng nào mà không phải sửa mã']],
])}
${x.h('A routine that works', 'Một quy trình dùng được')}
${x.ol(
  ['Repeat the error with the smallest possible input. Write that input down.', 'Làm lỗi xuất hiện lại với dữ liệu nhỏ nhất có thể. Ghi lại dữ liệu đó.'],
  ['Say what you expected and what you got.', 'Nói rõ mong đợi gì và nhận được gì.'],
  ['Cut in half: print a value in the middle. Right there? The error is below. Already wrong? It is above.', 'Chia đôi: in một giá trị ở giữa. Ở đó đúng thì lỗi nằm bên dưới. Ở đó đã sai thì lỗi nằm bên trên.'],
  ['Change **one** thing, then test again.', 'Đổi **một** thứ, rồi thử lại.'],
)}
${x.loi()}
${x.ul(
  ['**Changing things at random** until it seems to work. The error is usually hidden, not gone.', '**Sửa bừa** tới khi có vẻ chạy được. Lỗi thường chỉ bị che đi chứ chưa hết.'],
  ['**Ignoring warnings** because "it runs". In this course several crashing programs had a warning first: a missing `&`, a returned local address, a function that never stops calling itself.', '**Bỏ qua cảnh báo** vì "vẫn chạy mà". Trong khoá này, nhiều chương trình bị sập đã có cảnh báo từ trước: thiếu `&`, trả về địa chỉ biến cục bộ, hàm tự gọi mình không dừng.'],
  ['**A debugging `printf` without `\\n`.** The text can stay in the buffer and never appear if the program crashes.', '**`printf` gỡ lỗi mà thiếu `\\n`.** Chữ có thể nằm lại trong bộ đệm và không bao giờ hiện ra nếu chương trình sập.'],
)}
${x.bt(
  { q: ['Classify: (a) missing `)`; (b) the average is always whole; (c) the program stops with "Segmentation fault"; (d) `call to undeclared function`.', 'Phân loại: (a) thiếu `)`; (b) trung bình lúc nào cũng là số nguyên; (c) chương trình dừng với "Segmentation fault"; (d) `call to undeclared function`.'], s: ['(a) syntax, (b) logic, (c) runtime, (d) compile error, usually a missing `#include` or a misspelled name.', '(a) cú pháp, (b) logic, (c) thời gian chạy, (d) lỗi biên dịch, thường do thiếu `#include` hoặc gõ sai tên.'] },
  { q: ['Repair `average` completely and test it with 6, 0, 9, and then with 0, 0. What must you add for the second case?', 'Sửa trọn vẹn hàm `average`, thử với 6, 0, 9, rồi với 0, 0. Trường hợp thứ hai cần thêm gì?'], g: ['count can be 0.', 'count có thể bằng 0.'], s: x.run('n11-bt2', R`
#include <stdio.h>

double average(const int a[], int n) {
    int sum = 0, count = 0;
    for (int i = 0; i < n; i++) {
        if (a[i] > 0) {
            sum += a[i];
            count++;
        }
    }
    if (count == 0) return 0;
    return (double)sum / count;
}

int main(void) {
    int a[] = {6, 0, 9}, b[] = {0, 0};
    printf("%.2f %.2f\n", average(a, 3), average(b, 2));
    return 0;
}
`) },
  { q: ['This should print 1 to 5 but prints nothing: `for (int i = 1; i > 5; i++) printf("%d ", i);`. Which single value would you print to find out?', 'Đoạn này phải in 1 đến 5 mà không in gì: `for (int i = 1; i > 5; i++) printf("%d ", i);`. Bạn sẽ in giá trị nào để tìm ra lỗi?'], s: ['The condition itself, before the loop: `printf("%d\\n", 1 > 5);` gives 0. The sign must be `<=`.', 'Chính điều kiện, đặt trước vòng lặp: `printf("%d\\n", 1 > 5);` cho 0. Dấu phải là `<=`.'] },
)}
${x.mayS()}
`}));

export const n12 = bai((x, t) => ({
  mt: x.mt(
    ['recognise each of the ten mistakes from what you see on the screen', 'nhận ra từng lỗi trong mười lỗi qua thứ hiện trên màn hình'],
    ['know which ones the compiler reports and which ones it does not', 'biết lỗi nào trình biên dịch báo, lỗi nào không'],
    ['repair a program that contains several of them', 'sửa được một chương trình có nhiều lỗi cùng lúc'],
  ),
  than: `
${x.h('Symptom, reporter, cure', 'Triệu chứng, ai báo, cách chữa')}
${x.p('The third column says what happened with the settings of this course on this machine (`-Wall -Wextra`). Other compilers may be quieter.', 'Cột thứ ba là điều đã xảy ra với cài đặt của khoá này trên máy này (`-Wall -Wextra`). Trình biên dịch khác có thể im lặng hơn.')}
${x.tb(['#', ['What you see', 'Bạn thấy gì'], ['Does the compiler warn?', 'Trình biên dịch có báo?'], ['Cure', 'Cách chữa'], ['Lesson', 'Bài']], [
  ['1', ['the `if` is always true and x changes', '`if` luôn đúng và x bị đổi'], ['yes', 'có'], '`==`', '3.2'],
  ['2', ['crash right after typing a number', 'sập ngay sau khi gõ một số'], ['yes', 'có'], '`&n`', '2.3'],
  ['3', ['results without decimals: 3.00', 'kết quả mất phần lẻ: 3.00'], ['**no**', '**không**'], '`(double)a / b`', '2.2'],
  ['4', ['strange numbers, or a crash somewhere else', 'số lạ, hoặc sập ở chỗ khác'], ['only when the index is a constant', 'chỉ khi chỉ số là hằng'], '`i < n`', '8.1'],
  ['5', ['two or more answers for one choice', 'một lựa chọn mà ra hai, ba câu trả lời'], ['**no**', '**không**'], '`break;`', '4.1'],
  ['6', ['the program never stops', 'chương trình không dừng'], ['rarely', 'hiếm khi'], ['change the variable of the condition', 'cập nhật biến trong điều kiện'], '4.2'],
  ['7', ['two equal texts are "different"', 'hai chuỗi giống nhau mà ra "khác"'], ['only with a text in quotes', 'chỉ khi so với chữ trong nháy'], '`strcmp(a, b) == 0`', '9.2'],
  ['8', ['a result that changes for no reason', 'kết quả thay đổi vô cớ'], ['often', 'thường có'], '`int sum = 0;`', '2.1'],
  ['9', ['memory use keeps growing', 'bộ nhớ dùng cứ tăng dần'], ['**no**', '**không**'], ['one `free` for each `malloc`', 'mỗi `malloc` một `free`'], '6.3, N2.1'],
  ['10', ['the file is empty or cut', 'tệp trống hoặc bị cụt'], ['**no**', '**không**'], '`fclose(f)`', '10.1'],
])}
${x.p('Look at the rows with **no**. Those are the ones you must check with your own eyes, because no message will come.', 'Hãy để ý các hàng ghi **không**. Đó là những lỗi bạn phải tự kiểm bằng mắt, vì sẽ không có thông báo nào.')}
${x.h('A quiet one: comparing two strings', 'Một lỗi im lặng: so sánh hai chuỗi')}
${x.run('n12-chuoi', R`
#include <stdio.h>
#include <string.h>

int same(const char *a, const char *b) {
    return a == b;
}

int main(void) {
    char typed[] = "yes", answer[] = "yes";
    printf("==     : %d\n", same(typed, answer));
    printf("strcmp : %d\n", strcmp(typed, answer) == 0);
    return 0;
}
`)}
${x.p('No warning at all. Two arrays with the same letters stand at two different addresses.', 'Không một cảnh báo. Hai mảng có cùng các chữ cái nhưng nằm ở hai địa chỉ khác nhau.')}
${x.h('Traced: a loop that is one step too long', 'Chạy tay: vòng lặp dài quá một bước')}
${x.san('n12-mang', R`
#include <stdio.h>

int main(void) {
    int a[4] = {1, 2, 3, 4};
    int n = 4;
    for (int i = n; i > 0; i--) {
        printf("%d ", a[i]);
    }
    printf("\n");
    return 0;
}
`)}
${x.tb(['i', '`a[i]`', ['Allowed?', 'Được phép?']], [['4', ['outside', 'ngoài mảng'], ['**no**: indexes are 0 to 3', '**không**: chỉ số từ 0 đến 3']], ['3', '4', ['yes', 'được']], ['2', '3', ['yes', 'được']], ['1', '2', ['yes', 'được']], ['0', ['never reached', 'không tới'], ['the first element is missing too', 'thiếu luôn phần tử đầu']]])}
${x.p('Counting down needs both borders changed: `for (int i = n - 1; i >= 0; i--)`.', 'Khi đếm lùi phải đổi cả hai đầu: `for (int i = n - 1; i >= 0; i--)`.')}
${x.h('Five more that did not make the list', 'Thêm năm lỗi ngoài danh sách')}
${x.ul(
  ['A `;` after `if (…)` or `for (…)` (lessons 4.1 and 4.2).', 'Dấu `;` sau `if (…)` hoặc `for (…)` (bài 4.1 và 4.2).'],
  ['`%f` instead of `%lf` in `scanf` for a `double` (lesson 2.3).', '`%f` thay cho `%lf` trong `scanf` với `double` (bài 2.3).'],
  ['`%c` that swallows the Enter key (lesson 2.3).', '`%c` nuốt mất phím Enter (bài 2.3).'],
  ['A string without room for `\\0` (lesson 9.1).', 'Chuỗi không còn chỗ cho `\\0` (bài 9.1).'],
  ['`while (!feof(f))` (lesson 10.2).', '`while (!feof(f))` (bài 10.2).'],
)}
${x.h('Before you hand in: a one-minute check', 'Trước khi nộp: một phút tự kiểm')}
${x.ol(
  ['Compile with all warnings. Zero messages.', 'Biên dịch với đủ cảnh báo. Không còn thông báo nào.'],
  ['For every `/`: are both sides whole numbers, and is that what I want? Can the divisor be 0?', 'Với mỗi dấu `/`: hai vế có phải số nguyên không, và mình có muốn vậy không? Số chia có thể bằng 0 không?'],
  ['For every loop: first value, last value, and which line brings the end closer?', 'Với mỗi vòng lặp: giá trị đầu, giá trị cuối, và dòng nào đưa tới gần điểm dừng?'],
  ['For every `malloc` a `free`, for every `fopen` a `NULL` check and an `fclose`.', 'Mỗi `malloc` một `free`; mỗi `fopen` một lần kiểm tra `NULL` và một `fclose`.'],
)}
${x.bt(
  { q: ['Give the number (1–10) of the mistake: (a) `while (x != 0) printf("%d", x);` (b) `double avg = total / n;` with two `int` (c) `case 1: add(); case 2: show();` (d) `if (name == "An")`.', 'Cho biết số thứ tự (1–10) của lỗi: (a) `while (x != 0) printf("%d", x);` (b) `double avg = total / n;` với hai `int` (c) `case 1: add(); case 2: show();` (d) `if (name == "An")`.'], s: ['6, 3, 5, 7.', '6, 3, 5, 7.'] },
  { q: ['Find the four mistakes without a computer. The program should read 3 marks and print the average.', 'Tìm bốn lỗi mà không dùng máy. Chương trình phải đọc 3 điểm và in trung bình.'], g: ['Look at the start value, the limit of the loop, the `scanf` and the division.', 'Xem giá trị ban đầu, giới hạn vòng lặp, lệnh `scanf` và phép chia.'], s: `<p>${t('The broken program, as the compiler sees it (it reports only part of the problems):', 'Chương trình hỏng, dưới mắt trình biên dịch (nó chỉ báo được một phần):')}</p>\n${x.err('n12-bt2', R`
#include <stdio.h>

int main(void) {
    int a[3], sum;
    for (int i = 0; i <= 3; i++) {
        scanf("%d", a[i]);
        sum += a[i];
    }
    printf("%.2f\n", (double)(sum / 3));
    return 0;
}
`)}\n<p>${t('`sum` starts without a value; `i <= 3` goes too far; `&a[i]` is needed; `(double)(sum / 3)` casts too late. Repaired:', '`sum` chưa có giá trị ban đầu; `i <= 3` đi quá; phải là `&a[i]`; `(double)(sum / 3)` ép kiểu quá muộn. Bản đã sửa:')}</p>\n${x.run('n12-bt2b', R`
#include <stdio.h>

int main(void) {
    int a[3], sum = 0;
    for (int i = 0; i < 3; i++) {
        scanf("%d", &a[i]);
        sum += a[i];
    }
    printf("%.2f\n", (double)sum / 3);
    return 0;
}
`, { nhap: ['7 8 8'] })}` },
  { q: ['Keep your own list: after each practice session write down one mistake, its symptom and its cure.', 'Lập danh sách của riêng bạn: sau mỗi buổi luyện, ghi lại một lỗi, triệu chứng và cách chữa.'] },
)}
${x.mayS()}
`}));

export const n21 = bai((x, t) => ({
  mt: x.mt(
    ['say for any variable whether it lives on the stack or on the heap', 'nói được mỗi biến nằm trên stack hay trên heap'],
    ['draw the stack while functions call each other', 'vẽ được stack trong lúc các hàm gọi nhau'],
    ['recognise a dangling pointer, a leak and a stack overflow from their reports', 'nhận ra con trỏ treo, rò rỉ bộ nhớ và tràn stack qua báo cáo của chúng'],
  ),
  than: `
${x.h('A pile of plates and a warehouse', 'Chồng đĩa và nhà kho')}
${x.p('The **stack** (ngăn xếp) is a pile of plates. Each call puts a plate on top: the **frame** (khung), with the parameters and local variables of that call. When the function returns, the top plate is taken away. The **heap** (vùng nhớ động) is a warehouse: you rent a place of any size, you keep the ticket (the pointer), and you must return the place yourself.', '**Stack** (ngăn xếp) là một chồng đĩa. Mỗi lời gọi hàm đặt thêm một cái đĩa lên trên: đó là **frame** (khung), chứa tham số và biến cục bộ của lời gọi ấy. Hàm trả về thì cái đĩa trên cùng bị lấy đi. **Heap** (vùng nhớ động) là nhà kho: bạn thuê một chỗ lớn nhỏ tuỳ ý, giữ tấm vé (con trỏ), và phải tự trả chỗ.')}
${x.tb([['', ''], 'Stack', 'Heap'], [
  [['Who creates it', 'Ai tạo'], ['the call, automatically', 'lời gọi hàm, tự động'], ['you, with `malloc`', 'bạn, bằng `malloc`']],
  [['Until when', 'Tới khi nào'], ['the function returns', 'hàm trả về'], ['you call `free`', 'bạn gọi `free`']],
  [['Size', 'Kích thước'], ['small: 8 MB is a common limit on macOS and Linux', 'nhỏ: thường giới hạn 8 MB trên macOS và Linux'], ['large: as much as the system gives', 'lớn: hệ thống cho bao nhiêu dùng bấy nhiêu']],
  [['Typical mistake', 'Lỗi hay gặp'], ['returning the address of a local variable; endless recursion', 'trả về địa chỉ biến cục bộ; đệ quy không dừng'], ['forgetting `free`; using memory after `free`', 'quên `free`; dùng sau khi đã `free`']],
])}
${x.h('Traced: frames going up and down', 'Chạy tay: các frame chồng lên và hạ xuống')}
${x.run('n21-frame', R`
#include <stdio.h>

int square(int n) {
    int r = n * n;
    return r;
}

int sumOfSquares(int a, int b) {
    int s = square(a) + square(b);
    return s;
}

int main(void) {
    int result = sumOfSquares(3, 4);
    printf("%d\n", result);
    return 0;
}
`)}
${x.tb([['Moment', 'Thời điểm'], ['Stack, top on the left', 'Stack, đỉnh ở bên trái']], [
  [['main starts', 'main bắt đầu'], 'main{result=?}'], [['calls sumOfSquares', 'gọi sumOfSquares'], 'sumOfSquares{a=3, b=4, s=?} · main{result=?}'], [['calls square(3)', 'gọi square(3)'], '**square{n=3, r=9}** · sumOfSquares{a=3, b=4, s=?} · main{result=?}'], [['square returns 9, frame removed', 'square trả 9, frame bị gỡ'], 'sumOfSquares{a=3, b=4, s=?} · main{result=?}'], [['calls square(4)', 'gọi square(4)'], '**square{n=4, r=16}** · sumOfSquares{…} · main{result=?}'], [['back in sumOfSquares', 'quay lại sumOfSquares'], 'sumOfSquares{a=3, b=4, s=25} · main{result=?}'], [['back in main', 'quay lại main'], 'main{result=25}'],
])}
${x.p('The second call of `square` gets a fresh frame, usually in the same place as the first one. That is why an old address into a removed frame points at somebody else\'s data.', 'Lời gọi `square` thứ hai nhận một frame mới, thường nằm đúng chỗ của frame trước. Vì vậy, địa chỉ cũ trỏ vào một frame đã gỡ sẽ dẫn tới dữ liệu của người khác.')}
${x.h('Three broken programs and their reports', 'Ba chương trình hỏng và báo cáo của chúng')}
${x.p('**Address of a local variable.** The compiler sees it.', '**Địa chỉ của biến cục bộ.** Trình biên dịch nhìn ra.')}
${x.err('n21-diachi', R`
#include <stdio.h>

int *wrong(void) {
    int x = 5;
    return &x;
}

int main(void) {
    int *p = wrong();
    printf("%d\n", *p);
    return 0;
}
`)}
${x.p('Following `p` afterwards is undefined behaviour. Two correct ways: return the value itself (`int`), or put it on the heap and let the caller free it.', 'Đi theo `p` sau đó là hành vi không xác định. Hai cách đúng: trả về chính giá trị (`int`), hoặc đặt nó trên heap và để nơi gọi `free`.')}
${x.p('**Leak (rò rỉ).** The pointer disappears, the memory stays. No error, no warning. macOS has a command called `leaks` that looks for blocks nobody points to any more.', '**Rò rỉ (leak).** Con trỏ mất, còn vùng nhớ thì ở lại. Không lỗi, không cảnh báo. macOS có lệnh `leaks` đi tìm những vùng nhớ không còn ai trỏ tới.')}
${x.sh('n21-ro', { 'main.c': R`
#include <stdio.h>
#include <stdlib.h>

void job(void) {
    int *a = malloc(100 * sizeof(int));
    if (a == NULL) return;
    a[0] = 1;
    printf("%d\n", a[0]);
}                                  // a is gone, 400 bytes are not ||| a mất, 400 byte thì còn

int main(void) {
    for (int i = 0; i < 1000; i++) job();
    return 0;
}
` }, ['clang -std=c11 -Wall -Wextra -g main.c -o app', 'leaks --atExit -- ./app 2>/dev/null | grep "leaks for"'], { hong: true })}
${x.p('1000 calls, about 1000 lost blocks (the tool may miss one or two). Each takes 448 bytes, because the system rounds 400 up. On Linux, Valgrind or `-fsanitize=address` does this job (not run here). The cure is one line at the end of `job`: `free(a);`.', 'Gọi 1000 lần, mất khoảng 1000 vùng (công cụ có thể bỏ sót một hai vùng). Mỗi vùng chiếm 448 byte, vì hệ thống làm tròn 400 lên. Trên Linux, việc này do Valgrind hoặc `-fsanitize=address` làm (chưa chạy ở đây). Cách chữa là một dòng ở cuối `job`: `free(a);`.')}
${x.p('**Stack overflow (tràn stack).** A function that calls itself without ever stopping adds plates until there is no room.', '**Tràn stack (stack overflow).** Một hàm tự gọi mình mà không có điểm dừng sẽ chồng đĩa mãi tới khi hết chỗ.')}
${x.san('n21-tran', R`
#include <stdio.h>

int down(int n) {
    int next = down(n - 1);
    return next + 1;
}

int main(void) {
    printf("%d\n", down(5));
    return 0;
}
`, { canh: true })}
${x.p('Only the first frame of `down` is shown; the real report repeats the same line more than 250 times. The compiler had already warned: `all paths through this function will call itself [-Winfinite-recursion]`.', 'Ở đây chỉ giữ một dòng frame của `down`; báo cáo thật lặp lại đúng dòng đó hơn 250 lần. Trình biên dịch cũng đã cảnh báo từ trước: `all paths through this function will call itself [-Winfinite-recursion]`.')}
${x.p('A function that calls itself (recursion, đệ quy) needs a stopping case first: `if (n == 0) return 0;`.', 'Hàm tự gọi chính mình (đệ quy, recursion) phải có điểm dừng đặt trước: `if (n == 0) return 0;`.')}
${x.loi()}
${x.ul(
  ['**`double data[2000000];` inside `main`.** That is 16 MB, more than a usual stack. The program can crash before the first line. Use `malloc`.', '**`double data[2000000];` trong `main`.** Đó là 16 MB, lớn hơn stack thông thường. Chương trình có thể sập trước cả dòng đầu tiên. Hãy dùng `malloc`.'],
  ['**Calling `free` on a normal variable.** Only what came from `malloc`, `calloc` or `realloc` may be freed.', '**Gọi `free` cho biến thường.** Chỉ được trả những gì nhận từ `malloc`, `calloc` hoặc `realloc`.'],
  ['**Two pointers to one block.** After `free(p)`, the copy `q` is dangling too. Setting only `p = NULL` does not help `q`.', '**Hai con trỏ cùng trỏ một vùng.** Sau `free(p)`, bản sao `q` cũng thành con trỏ treo. Chỉ gán `p = NULL` thì không cứu được `q`.'],
)}
${x.bt(
  { q: ['Stack or heap: a parameter `int n`; the block from `malloc(40)`; the pointer variable that keeps its address; `char name[20]` inside a function?', 'Stack hay heap: tham số `int n`; vùng nhớ từ `malloc(40)`; biến con trỏ giữ địa chỉ vùng đó; `char name[20]` trong một hàm?'], s: ['Stack, heap, stack, stack. The pointer and the block are two different things.', 'Stack, heap, stack, stack. Con trỏ và vùng nhớ là hai thứ khác nhau.'] },
  { q: ['Repair `wrong()` in both ways.', 'Sửa `wrong()` theo cả hai cách.'], s: x.run('n21-bt2', R`
#include <stdio.h>
#include <stdlib.h>

int byValue(void) {
    int x = 5;
    return x;
}

int *onHeap(void) {
    int *p = malloc(sizeof(int));
    if (p != NULL) *p = 5;
    return p;                   // the caller frees it ||| nơi gọi phải free
}

int main(void) {
    printf("%d\n", byValue());
    int *p = onHeap();
    if (p != NULL) printf("%d\n", *p);
    free(p);
    return 0;
}
`) },
  { q: ['Draw the stack at its highest point for `fact(3)`, where `int fact(int n) { if (n <= 1) return 1; return n * fact(n - 1); }`.', 'Vẽ stack lúc cao nhất khi gọi `fact(3)`, với `int fact(int n) { if (n <= 1) return 1; return n * fact(n - 1); }`.'], s: ['fact{n=1} · fact{n=2} · fact{n=3} · main. Then the answers come back: 1, 2, 6.', 'fact{n=1} · fact{n=2} · fact{n=3} · main. Sau đó các kết quả lần lượt quay về: 1, 2, 6.'] },
  { q: ['A function has two `return` lines and one `malloc` at the top. What must you check?', 'Một hàm có hai chỗ `return` và một `malloc` ở đầu. Bạn phải kiểm tra điều gì?'], s: ['That **every** way out frees the block or hands it to the caller.', 'Rằng **mọi** lối ra đều `free` vùng nhớ, hoặc trao nó cho nơi gọi.'] },
)}
${x.mayS()}
`}));

export const n31 = bai((x, t) => ({
  mt: x.mt(
    ['move through an array with a pointer instead of an index', 'đi qua mảng bằng con trỏ thay cho chỉ số'],
    ['say where an array and a pointer differ', 'nói được mảng và con trỏ khác nhau ở đâu'],
    ['use a pointer to a pointer to change a pointer inside a function', 'dùng con trỏ tới con trỏ để đổi một con trỏ từ trong hàm'],
    ['sort with `qsort` and your own comparison function', 'sắp xếp bằng `qsort` với hàm so sánh tự viết'],
  ),
  than: `
${x.h('Walking with a pointer', 'Đi bằng con trỏ')}
${x.run('n31-di', R`
#include <stdio.h>

int main(void) {
    int a[4] = {10, 20, 30, 40};
    int *p = a;                      // same as &a[0] ||| giống &a[0]
    printf("%d %d %d\n", *p, *(p + 2), p[3]);
    int sum = 0;
    for (int *q = a; q < a + 4; q++) sum += *q;
    printf("sum = %d\n", sum);
    printf("step = %td element, %td bytes\n", (p + 1) - p, (char *)(p + 1) - (char *)p);
    return 0;
}
`)}
${x.tb([['Turn', 'Lượt'], ['q points to', 'q trỏ tới'], '`*q`', 'sum'], [['1', 'a[0]', '10', '10'], ['2', 'a[1]', '20', '30'], ['3', 'a[2]', '30', '60'], ['4', 'a[3]', '40', '100'], ['–', ['a + 4: just behind the end, stop', 'a + 4: ngay sau cuối mảng, dừng'], ['not read', 'không đọc'], '100']])}
${x.p('`p + 1` moves by one **element**, which is 4 bytes for an `int`. You may form the address just behind the end, to compare with it, but you must not read there.', '`p + 1` dời đi một **phần tử**, tức 4 byte với `int`. Bạn được phép tạo địa chỉ ngay sau cuối mảng để so sánh, nhưng không được đọc ở đó.')}
${x.h('An array is not a pointer', 'Mảng không phải là con trỏ')}
${x.p('In most expressions the name `a` turns into the address of its first box. That is why the two look alike. But three things differ:', 'Trong phần lớn biểu thức, tên `a` đổi thành địa chỉ của ô đầu tiên. Vì vậy hai thứ trông giống nhau. Nhưng có ba điểm khác:')}
${x.tb([['', ''], '`int a[4]`', '`int *p = a`'], [['`sizeof`', ['16: the whole array', '16: cả mảng'], ['8: one address', '8: một địa chỉ']], [['Can it point elsewhere?', 'Trỏ sang chỗ khác được không?'], ['no: `a = b` is an error', 'không: `a = b` là lỗi'], ['yes: `p = b`', 'được: `p = b`']], [['Owns the boxes?', 'Có chứa các ô không?'], ['yes', 'có'], ['no, only knows where they are', 'không, chỉ biết chúng ở đâu']]])}
${x.h('A pointer to a pointer', 'Con trỏ tới con trỏ')}
${x.p('To change an `int` of the caller you pass `int *`. To change a **pointer** of the caller you pass `int **`. The rule is the same, one step higher.', 'Muốn đổi một `int` của nơi gọi, bạn truyền `int *`. Muốn đổi một **con trỏ** của nơi gọi, bạn truyền `int **`. Vẫn quy tắc đó, cao hơn một bậc.')}
${x.run('n31-hai', R`
#include <stdio.h>
#include <stdlib.h>

int makeArray(int **out, int n) {
    int *a = calloc(n, sizeof(int));
    if (a == NULL) return 0;
    *out = a;                        // changes the pointer in main ||| đổi con trỏ trong main
    return 1;
}

int main(void) {
    int *data = NULL;
    if (!makeArray(&data, 3)) return 1;
    data[1] = 7;
    printf("%d %d %d\n", data[0], data[1], data[2]);
    free(data);
    return 0;
}
`)}
${x.tb([['Name', 'Tên'], ['Type', 'Kiểu'], ['Holds', 'Chứa gì']], [['`data`', '`int *`', ['address of the first box on the heap', 'địa chỉ ô đầu tiên trên heap']], ['`out`', '`int **`', ['address of `data`', 'địa chỉ của `data`']], ['`*out`', '`int *`', ['`data` itself', 'chính là `data`']], ['`**out`', '`int`', ['the first box', 'ô đầu tiên']]])}
${x.h('Pointers to functions', 'Con trỏ hàm')}
${x.p('A function also has an address. If you pass it to another function, that function can call it back (callback). The library function `qsort` sorts anything, but it does not know what "smaller" means for your data. You tell it with a comparison function: negative = first one goes first, 0 = equal, positive = second one goes first.', 'Hàm cũng có địa chỉ. Truyền địa chỉ đó cho một hàm khác thì hàm kia gọi lại được nó (callback). Hàm thư viện `qsort` sắp xếp được mọi thứ, nhưng nó không biết "nhỏ hơn" nghĩa là gì với dữ liệu của bạn. Bạn cho nó biết bằng một hàm so sánh: âm = cái đầu đứng trước, 0 = bằng nhau, dương = cái sau đứng trước.')}
${x.run('n31-qsort', R`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { char name[20]; double mark; } Student;

int byMarkDown(const void *p, const void *q) {
    const Student *a = p, *b = q;
    return (a->mark < b->mark) - (a->mark > b->mark);
}

int byName(const void *p, const void *q) {
    const Student *a = p, *b = q;
    return strcmp(a->name, b->name);
}

void sortAndPrint(Student s[], int n, int (*cmp)(const void *, const void *)) {
    qsort(s, n, sizeof s[0], cmp);
    for (int i = 0; i < n; i++) printf("%s %.1f  ", s[i].name, s[i].mark);
    printf("\n");
}

int main(void) {
    Student s[] = {{"Chi", 6.5}, {"An", 8}, {"Binh", 9.5}};
    sortAndPrint(s, 3, byMarkDown);
    sortAndPrint(s, 3, byName);
    return 0;
}
`)}
${x.p('Read `int (*cmp)(const void *, const void *)` from the middle: `cmp` is a pointer to a function that takes two addresses and returns an `int`. The brackets around `*cmp` are required.', 'Đọc `int (*cmp)(const void *, const void *)` từ giữa ra: `cmp` là con trỏ tới một hàm nhận hai địa chỉ và trả về `int`. Cặp ngoặc quanh `*cmp` là bắt buộc.')}
${x.loi()}
${x.p('**Writing `*p + 1` for the next element.** That is "the value plus 1". The next element is `*(p + 1)`.', '**Viết `*p + 1` để lấy phần tử kế tiếp.** Đó là "giá trị cộng 1". Phần tử kế tiếp là `*(p + 1)`.')}
${x.p('**Calling the function instead of passing it.** `qsort(s, 3, size, byName())` is an error: there must be no brackets after the name.', '**Gọi hàm thay vì truyền hàm.** `qsort(s, 3, size, byName())` là lỗi: sau tên hàm không được có ngoặc.')}
${x.err('n31-goi', R`
#include <stdlib.h>

int cmp(const void *p, const void *q) {
    return *(const int *)p - *(const int *)q;
}

int main(void) {
    int a[2] = {2, 1};
    qsort(a, 2, sizeof a[0], cmp());
    return 0;
}
`)}
${x.p('**Passing the pointer itself when it has to change.** With `makeArray(int *out, …)` the function fills its own copy; `data` stays `NULL` and the memory leaks.', '**Truyền chính con trỏ khi cần đổi nó.** Với `makeArray(int *out, …)`, hàm chỉ gán vào bản sao của nó; `data` vẫn là `NULL` và vùng nhớ bị rò rỉ.')}
${x.bt(
  { q: ['For `int a[5] = {2, 4, 6, 8, 10}; int *p = a + 1;` what are `*p`, `p[2]`, `*(p - 1)`, `*p + 1`?', 'Với `int a[5] = {2, 4, 6, 8, 10}; int *p = a + 1;` thì `*p`, `p[2]`, `*(p - 1)`, `*p + 1` bằng mấy?'], s: ['4, 8, 2, 5.', '4, 8, 2, 5.'] },
  { q: ['Reverse an array with two pointers that walk towards each other.', 'Đảo ngược mảng bằng hai con trỏ đi về phía nhau.'], g: ['`while (l < r)`: swap `*l` and `*r`, then `l++`, `r--`.', '`while (l < r)`: đổi chỗ `*l` và `*r`, rồi `l++`, `r--`.'], s: x.run('n31-bt2', R`
#include <stdio.h>

int main(void) {
    int a[] = {1, 2, 3, 4};
    int *l = a, *r = a + 3;
    while (l < r) {
        int t = *l;
        *l++ = *r;
        *r-- = t;
    }
    printf("%d %d %d %d\n", a[0], a[1], a[2], a[3]);
    return 0;
}
`) },
  { q: ['Write `int apply(int (*f)(int), int x)` and call it with a function `twice` and a function `square`.', 'Viết `int apply(int (*f)(int), int x)` rồi gọi nó với hàm `twice` và hàm `square`.'], s: x.run('n31-bt3', R`
#include <stdio.h>

int twice(int n) { return 2 * n; }
int square(int n) { return n * n; }
int apply(int (*f)(int), int x) { return f(x); }

int main(void) {
    printf("%d %d\n", apply(twice, 5), apply(square, 5));
    return 0;
}
`) },
  { q: ['Sort an array of `int` in decreasing order with `qsort`.', 'Sắp xếp mảng `int` giảm dần bằng `qsort`.'], g: ['Compare as in `byMarkDown`. Subtracting two large numbers can overflow, so prefer two comparisons.', 'So sánh như `byMarkDown`. Trừ hai số lớn có thể bị tràn, nên dùng hai phép so sánh thì hơn.'] },
)}
${x.mayS()}
`}));

const SV_H = R`
#ifndef SINHVIEN_H
#define SINHVIEN_H

typedef struct {
    char ten[30];
    double diem;
} SinhVien;

double trungBinh(const SinhVien ds[], int n);

#endif
`;
const SV_C = R`
#include "sinhvien.h"

double trungBinh(const SinhVien ds[], int n) {
    double sum = 0;
    for (int i = 0; i < n; i++) sum += ds[i].diem;
    return n > 0 ? sum / n : 0;
}
`;
const SV_MAIN = R`
#include <stdio.h>
#include "sinhvien.h"

int main(void) {
    SinhVien ds[] = {{"An", 7.5}, {"Chi", 9}};
    printf("%.2f\n", trungBinh(ds, 2));
    return 0;
}
`;
export const n41 = bai((x, t) => ({
  mt: x.mt(
    ['split a program into `.h` and `.c` files that work together', 'tách chương trình thành các tệp `.h` và `.c` làm việc cùng nhau'],
    ['decide what goes in a header and what does not', 'biết thứ gì đặt trong header, thứ gì không'],
    ['write a Makefile that rebuilds only what changed', 'viết Makefile chỉ dịch lại phần đã thay đổi'],
    ['tell a missing file from a double definition by the message', 'nhìn thông báo là phân biệt được thiếu tệp hay định nghĩa hai lần'],
  ),
  than: `
${x.h('Menu and kitchen', 'Thực đơn và nhà bếp')}
${x.p('A header `.h` is the menu of a restaurant: it says what you can order. The `.c` file is the kitchen: how it is made. `main.c` reads the menu and never enters the kitchen. So you can rewrite the kitchen, and as long as the menu stays the same, `main.c` does not change.', 'Tệp header `.h` là thực đơn của quán: cho biết gọi được món gì. Tệp `.c` là nhà bếp: món đó làm ra sao. `main.c` chỉ đọc thực đơn, không vào bếp. Nhờ vậy bạn có thể viết lại phần bếp, và khi thực đơn còn nguyên thì `main.c` không phải sửa.')}
${x.tb([['In the `.h`', 'Trong `.h`'], ['In the `.c`', 'Trong `.c`']], [
  [['`struct`, `typedef`, `#define`', '`struct`, `typedef`, `#define`'], ['bodies of the functions', 'thân các hàm']],
  [['prototypes, ending with `;`', 'nguyên mẫu hàm, kết thúc bằng `;`'], ['helper functions nobody else needs (`static`)', 'các hàm phụ không ai khác cần (`static`)']],
  [['a header guard', 'header guard'], ['`#include "its own header"`', '`#include "header của chính nó"`']],
])}
${x.p('`#include <…>` looks in the folders of the compiler, `#include "…"` looks first in your own folder.', '`#include <…>` tìm trong các thư mục của trình biên dịch, `#include "…"` tìm trước trong thư mục của bạn.')}
${x.h('A complete small project', 'Một dự án nhỏ trọn vẹn')}
${x.sh('n41-make', { 'sinhvien.h': SV_H, 'sinhvien.c': SV_C, 'main.c': SV_MAIN, Makefile: `
CC = clang
CFLAGS = -std=c11 -Wall -Wextra

app: main.o sinhvien.o
${T}$(CC) $(CFLAGS) main.o sinhvien.o -o app

main.o: main.c sinhvien.h
${T}$(CC) $(CFLAGS) -c main.c

sinhvien.o: sinhvien.c sinhvien.h
${T}$(CC) $(CFLAGS) -c sinhvien.c

clean:
${T}rm -f *.o app
` }, ['make', './app', 'make', 'sleep 1; touch sinhvien.c; make', 'make clean'])}
${x.p('A rule reads: **target**: **what it needs**, then, after a real Tab key, the command. `make` compares the times of the files. What happened, call by call:', 'Một luật đọc là: **đích**: **những thứ nó cần**, rồi xuống dòng, bấm phím Tab thật, viết lệnh. `make` so thời gian sửa của các tệp. Diễn biến từng lần gọi:')}
${x.tb([['Call', 'Lần gọi'], ['What is older than its sources?', 'Thứ gì cũ hơn nguồn của nó?'], ['Commands', 'Lệnh được chạy']], [
  [['1st `make`', '`make` lần 1'], ['nothing exists yet', 'chưa có gì cả'], ['three: two compilations, one link', 'ba: hai lần dịch, một lần liên kết']],
  [['2nd `make`', '`make` lần 2'], ['nothing', 'không có'], ['none: "up to date"', 'không lệnh nào: "up to date"']],
  [['after `touch sinhvien.c`', 'sau `touch sinhvien.c`'], ['`sinhvien.o`, then `app`', '`sinhvien.o`, rồi `app`'], ['two: `main.c` is not compiled again', 'hai: `main.c` không bị dịch lại']],
])}
${x.p('(`touch` marks a file as just changed.) On Windows the name of the program may be `mingw32-make`, and the compiler `gcc`; that was not run here.', '(`touch` đánh dấu một tệp là vừa được sửa.) Trên Windows, chương trình này có thể mang tên `mingw32-make` và trình biên dịch là `gcc`; phần đó chưa chạy ở đây.')}
${x.h('Why the header guard is there', 'Vì sao cần header guard')}
${x.p('Large projects often include one header twice without noticing: `a.h` includes it, and `main.c` includes both. Here we do it on purpose, without a guard.', 'Dự án lớn thường nạp một header hai lần mà không để ý: `a.h` nạp nó, rồi `main.c` nạp cả hai. Ở đây ta cố ý làm vậy, và không có guard.')}
${x.sh('n41-guard', { 'point.h': R`
typedef struct { int x, y; } Point;
`, 'main.c': R`
#include "point.h"
#include "point.h"

int main(void) {
    Point p = {1, 2};
    return p.x;
}
` }, ['clang -std=c11 -Wall -Wextra main.c -o app'], { hong: true })}
${x.p('With the guard, the second time `POINT_H` is already defined and everything up to `#endif` is skipped. Use a different name in every header.', 'Có guard thì lần thứ hai `POINT_H` đã được định nghĩa, và mọi thứ tới `#endif` bị bỏ qua. Mỗi header phải dùng một tên khác nhau.')}
${x.loi()}
${x.p('**Forgetting a `.c` file.** Every line is correct, but the linker cannot find the body of the function.', '**Quên một tệp `.c`.** Dòng nào cũng đúng, nhưng trình liên kết không tìm thấy thân hàm.')}
${x.sh('n41-thieu', { 'sinhvien.h': SV_H, 'main.c': SV_MAIN }, ['clang -std=c11 -Wall -Wextra main.c -o app'], { hong: true, an: true })}
${x.p('**Including a `.c` file.** If `main.c` has `#include "sinhvien.c"` and you also compile `sinhvien.c`, the function exists twice. (The names under `…/T/` are temporary files; they change on every run.)', '**Nạp một tệp `.c`.** Nếu `main.c` có `#include "sinhvien.c"` mà bạn vẫn biên dịch `sinhvien.c`, hàm sẽ tồn tại hai lần. (Các tên trong `…/T/` là tệp tạm, mỗi lần chạy một khác.)')}
${x.sh('n41-trung', { 'f.c': R`
int f(void) { return 1; }
`, 'main.c': R`
#include "f.c"

int main(void) { return f(); }
` }, ['clang -std=c11 -Wall -Wextra main.c f.c -o app'], { hong: true })}
${x.p('**Spaces instead of a Tab in the Makefile.** `make` answers `missing separator`.', '**Dùng dấu cách thay cho Tab trong Makefile.** `make` trả lời `missing separator`.')}
${x.sh('n41-tab', { Makefile: `
app:
    echo hello
` }, ['make'], { hong: true })}
${x.bt(
  { q: ['Where does each go, `.h` or `.c`: a prototype, a function body, `#define MAX 100` used by two files, `#include <stdio.h>` used only inside one function body?', 'Mỗi thứ đặt ở `.h` hay `.c`: nguyên mẫu hàm, thân hàm, `#define MAX 100` dùng ở hai tệp, `#include <stdio.h>` chỉ dùng trong một thân hàm?'], s: ['`.h`, `.c`, `.h`, `.c`.', '`.h`, `.c`, `.h`, `.c`.'] },
  { q: ['Type the project above, run `make`, then change a mark in `main.c`. Which commands run?', 'Gõ lại dự án trên, chạy `make`, rồi đổi một điểm trong `main.c`. Những lệnh nào được chạy?'], s: ['The compilation of `main.c` and the link. `sinhvien.o` stays.', 'Lệnh dịch `main.c` và lệnh liên kết. `sinhvien.o` giữ nguyên.'] },
  { q: ['Add `int timMax(const SinhVien ds[], int n)`. Which files do you touch?', 'Thêm `int timMax(const SinhVien ds[], int n)`. Bạn phải sửa những tệp nào?'], g: ['Menu, kitchen, customer.', 'Thực đơn, nhà bếp, khách.'], s: ['`sinhvien.h` (prototype), `sinhvien.c` (body), `main.c` (call).', '`sinhvien.h` (nguyên mẫu), `sinhvien.c` (thân hàm), `main.c` (lời gọi).'] },
  { q: ['Split your Workshop 5 into `main.c`, `sinhvien.c`, `tep.c` and two headers, with a Makefile.', 'Tách Workshop 5 của bạn thành `main.c`, `sinhvien.c`, `tep.c` và hai header, kèm một Makefile.'], g: ['`tep.h` needs the type `SinhVien`, so it includes `sinhvien.h`. Now the guard is really needed.', '`tep.h` cần kiểu `SinhVien` nên phải nạp `sinhvien.h`. Lúc này guard thật sự cần thiết.'] },
)}
${x.may()}
`}));

export const onTap = bai((x, t) => ({
  mt: x.mt(
    ['find your weak chapters in half an hour', 'tìm ra chương mình còn yếu trong nửa giờ'],
    ['type the four basic patterns without looking', 'gõ được bốn mẫu cơ bản mà không cần nhìn'],
    ['use the 85 minutes of the practical exam in a sensible order', 'dùng 85 phút thi thực hành theo thứ tự hợp lý'],
    ['predict the output of short tricky programs', 'đoán được kết quả của các đoạn mã ngắn có bẫy'],
  ),
  than: `
${x.h('The two exams, side by side', 'Hai bài thi đặt cạnh nhau')}
${x.p('These figures come from the syllabus quoted in lesson 0.2. Check the syllabus of your own term on FLM.', 'Các con số này lấy từ syllabus đã trích ở bài 0.2. Hãy xem lại syllabus đúng kỳ của bạn trên FLM.')}
${x.tb([['', ''], ['Practical Exam (PE)', 'Thi thực hành (PE)'], ['Final Exam (FE)', 'Thi cuối kỳ (FE)']], [
  [['Weight', 'Trọng số'], '30%', '30%'], [['Time', 'Thời gian'], ['85 minutes', '85 phút'], ['60 minutes', '60 phút']], [['Form', 'Hình thức'], ['write C programs', 'viết chương trình C'], ['multiple choice', 'trắc nghiệm']], [['Covers', 'Phạm vi'], 'CLO2–CLO8', 'CLO1–CLO9'], [['Must reach', 'Phải đạt'], ['more than 0', 'lớn hơn 0'], ['at least 4', 'ít nhất 4']],
])}
${x.h('Step 1: test yourself', 'Bước 1: tự kiểm tra')}
${x.p('Answer without notes. If you cannot do a row in the given time, reread that lesson first.', 'Làm mà không mở ghi chú. Hàng nào không làm nổi trong thời gian ghi kèm thì đọc lại bài đó trước.')}
${x.tb([['Task', 'Việc'], ['Time', 'Thời gian'], ['Lesson', 'Bài']], [
  [['read a number until it lies in 1–100', 'nhập một số tới khi nằm trong 1–100'], ['3 min', '3 phút'], '4.2'], [['print the sum of the digits of n', 'in tổng các chữ số của n'], ['4 min', '4 phút'], '3.1, 4.2'], [['`isPrime` as a function', 'viết hàm `isPrime`'], ['4 min', '4 phút'], '5.2'], [['`swap` with pointers', 'hàm `swap` bằng con trỏ'], ['2 min', '2 phút'], '6.2'], [['position of the largest element', 'vị trí phần tử lớn nhất'], ['3 min', '3 phút'], '8.1'], [['selection sort', 'sắp xếp chọn'], ['5 min', '5 phút'], '8.3'], [['count the words of a line', 'đếm số từ của một dòng'], ['5 min', '5 phút'], '9.1, Workshop 4'], [['array of structs: best student', 'mảng struct: sinh viên điểm cao nhất'], ['8 min', '8 phút'], '8.4'], [['read numbers from a file and add them', 'đọc các số từ tệp rồi cộng lại'], ['5 min', '5 phút'], '10.2'],
])}
${x.h('Step 2: four patterns to know by heart', 'Bước 2: bốn mẫu cần thuộc')}
${x.p('One program with all four: valid input, walking through an array, best so far, sorting. Type it from memory until it compiles the first time.', 'Một chương trình có đủ bốn mẫu: nhập hợp lệ, duyệt mảng, giữ giá trị tốt nhất, sắp xếp. Gõ lại theo trí nhớ tới khi biên dịch được ngay lần đầu.')}
${x.run('n5-mau', R`
#include <stdio.h>
#define MAX 100

int main(void) {
    int a[MAX], n;
    do {                                             // 1 valid input ||| 1 nhập hợp lệ
        printf("n (1-%d): ", MAX);
        scanf("%d", &n);
    } while (n < 1 || n > MAX);
    int sum = 0;
    for (int i = 0; i < n; i++) {                    // 2 walk and add ||| 2 duyệt và cộng dồn
        scanf("%d", &a[i]);
        sum += a[i];
    }
    int best = 0;
    for (int i = 1; i < n; i++) {                    // 3 best so far ||| 3 giữ giá trị tốt nhất
        if (a[i] > a[best]) best = i;
    }
    printf("average %.2f, max %d at %d\n", (double)sum / n, a[best], best);
    for (int i = 0; i < n - 1; i++) {                // 4 sort ||| 4 sắp xếp
        int min = i;
        for (int j = i + 1; j < n; j++) {
            if (a[j] < a[min]) min = j;
        }
        int t = a[i];
        a[i] = a[min];
        a[min] = t;
    }
    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\n");
    return 0;
}
`, { nhap: ['0', '4', '8 3 9 5'] })}
${x.tb([['After…', 'Sau…'], ['Array', 'Mảng'], ['Values', 'Giá trị']], [[['reading', 'khi đọc xong'], '8 3 9 5', 'sum = 25'], [['pattern 3', 'mẫu 3'], '8 3 9 5', 'best = 2'], [['sort, i = 0', 'sắp xếp, i = 0'], '**3** 8 9 5', ''], [['sort, i = 1', 'sắp xếp, i = 1'], '**3 5** 9 8', ''], [['sort, i = 2', 'sắp xếp, i = 2'], '**3 5 8 9**', '']])}
${x.h('Step 3: a plan for 85 minutes', 'Bước 3: kế hoạch cho 85 phút')}
${x.p('This is advice, not a rule of the exam. Adapt it to the number of questions you receive.', 'Đây là lời khuyên, không phải quy định của kỳ thi. Hãy chỉnh theo số câu bạn nhận được.')}
${x.tb([['Minutes', 'Phút'], ['What to do', 'Làm gì']], [
  ['0–8', ['Read every question. Mark the easy ones. Note the exact format of the output.', 'Đọc hết các câu. Đánh dấu câu dễ. Ghi lại đúng định dạng kết quả phải in.']],
  ['8–70', ['Easy ones first. Compile after every few lines. Run the example given in the question.', 'Làm câu dễ trước. Gõ vài dòng lại biên dịch. Chạy đúng ví dụ cho trong đề.']],
  ['70–80', ['Special cases: 0, negative numbers, an empty list, the largest size.', 'Các trường hợp đặc biệt: 0, số âm, danh sách rỗng, kích thước lớn nhất.']],
  ['80–85', ['Remove debugging lines. Check file names and that the final version is the one you hand in.', 'Xoá các dòng gỡ lỗi. Kiểm tra tên tệp và chắc chắn nộp đúng bản cuối.']],
])}
${x.p('A machine can compare your output sign by sign. An additional "Enter n:" or a missing space may cost the whole test. Print exactly what the question shows.', 'Máy có thể so kết quả của bạn từng ký tự một. Thừa một dòng "Enter n:" hoặc thiếu một dấu cách có thể mất cả ca kiểm thử. Hãy in đúng y như đề.')}
${x.h('Step 4: what does it print?', 'Bước 4: đoạn này in ra gì?')}
${x.p('Cover the output and write your answer first. Every line hides a trap from the course.', 'Che phần kết quả và viết đáp án của bạn trước. Mỗi dòng giấu một cái bẫy đã học.')}
${x.run('n5-doan', R`
#include <stdio.h>
#include <string.h>

int f(int x) { x = 100; return x; }

int main(void) {
    int a[5] = {1, 2, 3};
    int n = 7, i = 3;
    char s[20] = "PRF192";
    f(n);
    printf("A %d\n", n / 2 * 2);
    printf("B %.1f\n", (double)(n / 2));
    printf("C %d\n", a[3] + a[4]);
    printf("D %d %zu\n", (int)strlen(s), sizeof s);
    printf("E %d\n", i++ + 1);
    printf("F %d\n", i);
    printf("G %c\n", s[0] + 1);
    int *p = a;
    *(p + 1) = 9;
    printf("H %d\n", a[0] + a[1]);
    return 0;
}
`)}
${x.tb([['Line', 'Dòng'], ['Why', 'Vì sao']], [
  ['A', ['`f` changed only a copy and nobody stored its answer, so n is 7; 7 / 2 = 3, 3 × 2 = 6', '`f` chỉ đổi bản sao và không ai cất kết quả nó trả về, nên n vẫn là 7; 7 / 2 = 3, 3 × 2 = 6']], ['B', ['the cast comes after the whole division', 'ép kiểu sau khi đã chia nguyên']], ['C', ['the missing elements are 0', 'các phần tử không ghi được điền 0']], ['D', ['6 letters; the array has 20 boxes', '6 chữ; mảng có 20 ô']], ['E, F', ['`i++` gives 3 first, then i becomes 4', '`i++` đưa ra 3 trước, rồi i thành 4']], ['G', ["'P' + 1 = 'Q'", "'P' + 1 = 'Q'"]], ['H', ['`*(p + 1)` is `a[1]`: 1 + 9', '`*(p + 1)` chính là `a[1]`: 1 + 9']],
])}
${x.loi()}
${x.ul(
  ['**Reading solutions instead of typing.** You recognise the code and believe that you can write it. Test yourself with an empty file.', '**Đọc lời giải thay vì gõ.** Bạn thấy quen và tưởng mình viết được. Hãy tự thử với một tệp trống.'],
  ['**Writing 80 lines before the first compilation.** Then twenty messages come at once: `error: expected \';\'`, `use of undeclared identifier`, … Compile every 5 to 10 lines.', '**Viết 80 dòng rồi mới biên dịch lần đầu.** Khi đó hai mươi thông báo ập tới: `error: expected \';\'`, `use of undeclared identifier`, … Cứ 5 đến 10 dòng thì biên dịch một lần.'],
  ['**Handing in a file that does not compile.** Before a risky change, keep a copy of the version that works.', '**Nộp một tệp không biên dịch được.** Trước khi sửa lớn, hãy giữ một bản đang chạy tốt.'],
  ['**Skipping files because the practical exam does not cover them.** CLO9 is in the final exam.', '**Bỏ phần tệp vì thi thực hành không kiểm.** CLO9 có trong bài thi cuối kỳ.'],
)}
${x.bt(
  { q: ['(10 minutes) Read n, then n whole numbers. Print the sum of the even ones and how many are negative.', '(10 phút) Nhập n, rồi n số nguyên. In tổng các số chẵn và số lượng số âm.'], s: x.run('n5-bt1', R`
#include <stdio.h>

int main(void) {
    int n, x, even = 0, negative = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &x);
        if (x % 2 == 0) even += x;
        if (x < 0) negative++;
    }
    printf("%d\n%d\n", even, negative);
    return 0;
}
`, { nhap: ['5', '4 -3 -8 7 10'] }) },
  { q: ['(15 minutes) Read a line. Print how many vowels (a, e, i, o, u) it has, small or capital.', '(15 phút) Nhập một dòng. In số nguyên âm (a, e, i, o, u) trong dòng, không phân biệt hoa thường.'], g: ['`strchr("aeiou", c) != NULL` answers "is c one of these?". Be careful: it also finds `\\0`.', '`strchr("aeiou", c) != NULL` trả lời "c có nằm trong nhóm này không?". Cẩn thận: nó cũng tìm thấy `\\0`.'], s: x.run('n5-bt2', R`
#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main(void) {
    char s[100];
    if (fgets(s, sizeof s, stdin) == NULL) return 0;
    int count = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        if (strchr("aeiou", tolower((unsigned char)s[i])) != NULL) count++;
    }
    printf("%d\n", count);
    return 0;
}
`, { nhap: ['An hoc Lap Trinh C'] }) },
  { q: ['(25 minutes) Workshop 3 from an empty file, with one change: print only the students above the average mark.', '(25 phút) Làm lại Workshop 3 từ tệp trống, có một thay đổi: chỉ in các sinh viên có điểm trên trung bình.'], g: ['Two loops: the first computes the average, the second prints.', 'Hai vòng lặp: vòng đầu tính trung bình, vòng sau mới in.'] },
  { q: ['Do the simulated practical exam of this course in one sitting, with a clock.', 'Làm đề thực hành mô phỏng của khoá này trong một lần ngồi, có bấm giờ.'], g: ['It is the lesson "Final project" at the end of the course.', 'Đó là bài "Dự án cuối khoá" ở cuối khoá học.'] },
)}
${x.mayS()}
`}));
