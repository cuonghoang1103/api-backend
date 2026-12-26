/** PRF192 · phần đọc viết tay cho bài 1.1, 1.2, 1.3 (27/12/2026). Tiện ích và cách chạy lại mã: xem _c.mjs. */
import { bai, R } from './_c.mjs';

export const b11 = bai((x, t) => ({
  mt: x.mt(
    ['say what a program is, and what the CPU, the memory and the disk each do', 'nói được chương trình là gì, và CPU, bộ nhớ, ổ đĩa mỗi thứ làm việc gì'],
    ['turn a small everyday problem into ordered steps', 'đổi một bài toán nhỏ ngoài đời thành các bước có thứ tự'],
    ['follow a short C program line by line and predict what it prints', 'lần theo từng dòng của một chương trình C ngắn và đoán đúng thứ nó in ra'],
    ['read the two most common first errors: a missing `;` and a wrong capital letter', 'đọc được hai lỗi đầu đời hay gặp nhất: thiếu `;` và viết sai chữ hoa'],
  ),
  than: `
${x.h('A program is like a recipe', 'Chương trình giống một công thức nấu ăn')}
${x.p('A recipe has three things: ingredients, ordered steps, and a finished dish. A program (chương trình) has the same three things: **input** (the data you give it), **processing** (the steps) and **output** (the result). If you swap two steps of a recipe, the dish fails. If you swap two lines of a program, the result can be wrong too.', 'Một công thức nấu ăn có ba thứ: nguyên liệu, các bước theo thứ tự, và món ăn làm xong. Chương trình (program) cũng có đúng ba thứ đó: **đầu vào** (input, dữ liệu bạn đưa), **xử lý** (processing, các bước làm) và **đầu ra** (output, kết quả). Đảo hai bước của công thức thì món ăn hỏng. Đảo hai dòng của chương trình thì kết quả cũng có thể sai.')}
${x.p('The difference: a cook can guess what you mean. A computer cannot. It does not know that a mark of 85 is probably 8.5. So every step must be written out.', 'Khác nhau ở chỗ: người nấu có thể đoán ý bạn, còn máy tính thì không. Nó không biết điểm 85 chắc là 8.5 gõ thiếu dấu chấm. Vì vậy bước nào cũng phải viết ra rõ ràng.')}
${x.h('Three parts of the machine you should know', 'Ba bộ phận của máy cần biết')}
${x.tb([['Part', 'Bộ phận'], ['Its job', 'Việc của nó'], ['Think of it as', 'Hình dung như']], [
  ['CPU', ['does the calculations, one instruction after another', 'tính toán, làm lần lượt từng chỉ thị (instruction)'], ['the person cooking', 'người đứng bếp']],
  [['RAM (memory)', 'RAM (bộ nhớ)'], ['keeps the data while the program runs; empty again when the program ends', 'giữ dữ liệu trong lúc chương trình chạy; chương trình tắt là mất'], ['the kitchen table', 'mặt bàn bếp']],
  [['Disk', 'Ổ đĩa (disk)'], ['keeps files even when the power is off: your `.c` file, the program itself', 'giữ các tệp kể cả khi tắt máy: tệp `.c` của bạn, chính chương trình đã dịch'], ['the cupboard', 'tủ đồ']],
])}
${x.p('When you run a program, the system copies it from the disk to the memory. Then the CPU starts to follow it, from the first statement of `main`.', 'Khi bạn chạy một chương trình, hệ điều hành chép nó từ ổ đĩa vào bộ nhớ. Sau đó CPU làm theo từng câu lệnh, bắt đầu từ câu đầu tiên trong `main`.')}
${x.h('A complete example: the average of three marks', 'Ví dụ trọn vẹn: điểm trung bình ba môn')}
${x.p('First write the steps in plain words: (1) take three marks, (2) add them, (3) divide the sum by 3, (4) print. Then write each step in C.', 'Đầu tiên viết các bước bằng lời thường: (1) có ba điểm, (2) cộng lại, (3) lấy tổng chia 3, (4) in ra. Sau đó mới viết từng bước bằng C.')}
${x.run('11-tb', R`
#include <stdio.h>

int main(void) {
    double math = 7.0, physics = 8.5, english = 6.5;   // step 1 ||| bước 1
    double sum = math + physics + english;             // step 2 ||| bước 2
    double average = sum / 3;                          // step 3 ||| bước 3
    printf("Sum = %.1f\n", sum);                       // step 4 ||| bước 4
    printf("Average = %.2f\n", average);
    return 0;
}
`)}
${x.p('Trace it by hand. "Tracing" (chạy tay) means you play the CPU: go down one line at a time and write what is in the memory.', 'Hãy chạy tay (tracing). Nghĩa là bạn đóng vai CPU: đi xuống từng dòng một và ghi lại trong bộ nhớ đang có gì.')}
${x.tb([['After line', 'Sau dòng'], 'sum', 'average', ['On the screen', 'Trên màn hình']], [
  ['4', ['does not exist yet', 'chưa có'], ['does not exist yet', 'chưa có'], ['nothing', 'chưa có gì']],
  ['5', '7.0 + 8.5 + 6.5 = 22.0', ['does not exist yet', 'chưa có'], ['nothing', 'chưa có gì']],
  ['6', '22.0', '22.0 / 3 = 7.333…', ['nothing', 'chưa có gì']],
  ['7', '22.0', '7.333…', 'Sum = 22.0'],
  ['8', '22.0', '7.333…', 'Average = 7.33'],
])}
${x.p('Notice line 8: the memory holds 7.333…, but `%.2f` prints only two digits after the point. `\\n` means "go to a new line".', 'Để ý dòng 8: trong bộ nhớ là 7.333…, còn `%.2f` chỉ in hai chữ số sau dấu chấm. `\\n` nghĩa là "xuống dòng".')}
${x.loi()}
${x.p('**Missing `;`.** The compiler (trình biên dịch) refuses to build the program and points at the place where it expected the sign.', '**Thiếu `;`.** Trình biên dịch (compiler) không chịu tạo chương trình và chỉ vào chỗ nó đang chờ dấu này.')}
${x.err('11-thieu', R`
#include <stdio.h>

int main(void) {
    printf("Hello")
    return 0;
}
`)}
${x.p('How to read it: `main.c:4:20` is the file, line 4, column 20. `error` means "no program was made". The small `^` shows the exact place.', 'Cách đọc: `main.c:4:20` là tên tệp, dòng 4, cột 20. `error` nghĩa là "chưa tạo ra chương trình nào". Dấu `^` nhỏ chỉ đúng vị trí.')}
${x.p('**Wrong capital letter.** `Printf` and `printf` are two different names in C.', '**Sai chữ hoa.** Với C, `Printf` và `printf` là hai cái tên khác nhau.')}
${x.err('11-hoa', R`
#include <stdio.h>

int main(void) {
    Printf("Hello\n");
    return 0;
}
`)}
${x.p('The compiler does not know any function called `Printf`. It even suggests the right name. Other compilers may report this at a later step, with other words.', 'Trình biên dịch không biết hàm nào tên `Printf`. Nó còn gợi ý luôn tên đúng. Trình biên dịch khác có thể báo lỗi này ở bước sau, bằng câu chữ khác.')}
${x.p('**Running the old version.** You change the `.c` file but forget to compile again. The screen still shows the old result, because the machine runs the translated file, not the text you typed.', '**Chạy bản cũ.** Bạn sửa tệp `.c` nhưng quên biên dịch lại. Màn hình vẫn hiện kết quả cũ, vì máy chạy tệp đã dịch chứ không chạy đoạn chữ bạn vừa gõ.')}
${x.bt(
  { q: ['Write the steps, in plain words, to find the area of a rectangle from its two sides. Mark which step is input, processing, output.', 'Viết bằng lời thường các bước tính diện tích hình chữ nhật từ hai cạnh. Đánh dấu bước nào là đầu vào, xử lý, đầu ra.'], s: ['Input: take the length and the width. Processing: multiply them. Output: print the product.', 'Đầu vào: lấy chiều dài và chiều rộng. Xử lý: nhân hai số. Đầu ra: in tích đó.'] },
  { q: ['Change the marks in the example to 5, 6 and 10. Work out both printed lines on paper first, then run it.', 'Đổi ba điểm trong ví dụ thành 5, 6 và 10. Tính trên giấy hai dòng sẽ in ra trước, rồi mới chạy.'], g: ['The sum is 21.', 'Tổng là 21.'], s: ['`Sum = 21.0` and `Average = 7.00`.', '`Sum = 21.0` và `Average = 7.00`.'] },
  { q: ['Write a program that prints your name on one line and your class on the next line.', 'Viết chương trình in tên bạn trên một dòng và lớp của bạn trên dòng tiếp theo.'], g: ['Use `printf` twice, and end each text with `\\n`.', 'Dùng `printf` hai lần, cuối mỗi đoạn chữ có `\\n`.'], s: x.run('11-bt3', R`
#include <stdio.h>

int main(void) {
    printf("Nguyen Van An\n");
    printf("SE2001\n");
    return 0;
}
`) },
  { q: ['Swap lines 5 and 6 of the average program (the line that adds and the line that divides). What will the compiler say, and why?', 'Đổi chỗ dòng 5 và dòng 6 của chương trình tính trung bình (dòng cộng và dòng chia). Trình biên dịch sẽ báo gì, vì sao?'], g: ['Which name is used before it exists?', 'Tên nào được dùng khi nó chưa có?'], s: ['It reports `use of undeclared identifier \'sum\'`: when the division line is read, the name `sum` does not exist yet. Order matters.', 'Nó báo `use of undeclared identifier \'sum\'`: khi đọc tới dòng chia thì tên `sum` chưa được tạo. Thứ tự các dòng là quan trọng.'] },
)}
${x.may()}
`}));

export const b12 = bai((x, t) => ({
  mt: x.mt(
    ['take a problem through the five steps, from the question to a tested program', 'đưa một bài toán qua đủ năm bước, từ đề bài đến chương trình đã kiểm thử'],
    ['explain the difference between compiling and interpreting with one example', 'giải thích biên dịch (compile) khác thông dịch (interpret) bằng một ví dụ'],
    ['name the four small steps inside "Build", and say which one failed', 'kể tên bốn bước nhỏ nằm trong nút "Build", và nói được bước nào đang hỏng'],
    ['tell apart a compile error, a link error and a logic error', 'phân biệt lỗi biên dịch, lỗi liên kết và lỗi logic'],
  ),
  than: `
${x.h('The five steps on a real problem', 'Năm bước trên một bài toán thật')}
${x.p('**Problem.** A cinema ticket costs 75,000 đ. Groups of 5 or more people get 10% off. Read the number of people and print the total.', '**Đề bài.** Một vé xem phim giá 75.000 đ. Nhóm từ 5 người trở lên được giảm 10%. Nhập số người, in ra tổng tiền.')}
${x.tb([['Step', 'Bước'], ['What you do', 'Bạn làm gì'], ['For this problem', 'Với bài này']], [
  [['1 · Analyze', '1 · Phân tích'], ['find the input, the output and the rules', 'tìm đầu vào, đầu ra và các quy định'], ['input: number of people. Output: total. Rule: 5 or more means 10% off', 'đầu vào: số người. Đầu ra: tổng tiền. Quy định: từ 5 người thì giảm 10%']],
  [['2 · Design', '2 · Thiết kế'], ['write the steps in words', 'viết các bước bằng lời'], ['read n; total = n × 75000; if n ≥ 5, subtract a tenth; print total', 'đọc n; tổng = n × 75000; nếu n ≥ 5 thì bớt một phần mười; in tổng']],
  [['3 · Code', '3 · Viết mã'], ['turn each step into C', 'đổi từng bước thành C'], ['the program below', 'chương trình bên dưới']],
  [['4 · Compile', '4 · Biên dịch'], ['let the compiler translate and check it', 'để trình biên dịch dịch và kiểm tra'], ['fix until there is no error and no warning', 'sửa tới khi không còn lỗi (error) và cảnh báo (warning)']],
  [['5 · Test', '5 · Kiểm thử'], ['run with inputs whose answers you already know', 'chạy với dữ liệu mà bạn đã biết trước đáp án'], ['4, 5 and 0 people', '4, 5 và 0 người']],
])}
${x.run('12-ve', R`
#include <stdio.h>

int main(void) {
    int people;
    printf("People: ");
    scanf("%d", &people);
    int total = people * 75000;
    if (people >= 5) {
        total = total - total / 10;    // 10% off ||| giảm 10%
    }
    printf("Total: %d\n", total);
    return 0;
}
`, { nhap: ['5'] })}
${x.p('You have not learned `scanf` and `if` yet. For now just follow the numbers.', 'Bạn chưa học `scanf` và `if`. Lúc này chỉ cần lần theo các con số.')}
${x.tb([['Line', 'Dòng'], 'people', 'total', ['Why', 'Vì sao']], [
  ['6', '5', '?', ['you typed 5', 'bạn gõ 5']],
  ['7', '5', '375000', '5 × 75000'],
  ['8', '5', '375000', ['5 ≥ 5 is true, so line 9 runs', '5 ≥ 5 là đúng nên dòng 9 được chạy']],
  ['9', '5', '337500', '375000 − 37500'],
  ['11', '5', '337500', ['prints the total', 'in tổng tiền']],
])}
${x.p('**Choosing test values.** The rule changes at 5, so test just below it (4), exactly on it (5), and one odd case (0). Expected answers: 300000, 337500, 0. Write the expected answer before you run. If you look at the screen first, it is easy to believe a wrong number.', '**Chọn số để thử.** Quy định đổi ở mốc 5, nên hãy thử ngay dưới mốc (4), đúng mốc (5), và một ca đặc biệt (0). Đáp án mong đợi: 300000, 337500, 0. Hãy ghi đáp án mong đợi trước khi chạy. Nếu nhìn màn hình trước thì rất dễ tin vào một con số sai.')}
${x.h('Inside the Build button', 'Bên trong nút Build')}
${x.p('One click runs four programs in a row. Here they are one at a time, on a very small file. The lines that start with `$` are commands typed in a terminal.', 'Một lần bấm chạy liền bốn việc. Dưới đây là từng việc một, trên một tệp rất nhỏ. Dòng bắt đầu bằng `$` là lệnh gõ trong cửa sổ dòng lệnh (terminal).')}
${x.sh('12-bon-buoc', { 'main.c': R`
#include <stdio.h>
#define PRICE 75000

int main(void) {
    printf("%d\n", 2 * PRICE);
    return 0;
}
` }, ['clang -std=c11 -E main.c | tail -4', 'clang -std=c11 -S main.c && ls main.s', 'clang -std=c11 -c main.c && ls main.o', 'clang main.o -o app && ./app'])}
${x.tb([['Command', 'Lệnh'], ['Step', 'Bước'], ['What came out', 'Kết quả của bước']], [
  ['`-E`', ['preprocessing', 'tiền xử lý (preprocessing)'], ['still C text; `PRICE` has already become `75000`', 'vẫn là chữ C; `PRICE` đã được thay bằng `75000`']],
  ['`-S`', ['compiling', 'biên dịch (compiling)'], ['`main.s`: assembly, the CPU\'s language written in letters', '`main.s`: hợp ngữ, ngôn ngữ của CPU viết bằng chữ']],
  ['`-c`', ['assembling', 'hợp dịch (assembling)'], ['`main.o`: machine code, but `printf` is still missing', '`main.o`: mã máy, nhưng còn thiếu `printf`']],
  ['`main.o -o app`', ['linking', 'liên kết (linking)'], ['`app`: your code joined with the library, ready to run', '`app`: mã của bạn đã ghép với thư viện, chạy được']],
])}
${x.p('On Windows the last file usually ends in `.exe`. On macOS and Linux it has no ending.', 'Trên Windows tệp cuối thường có đuôi `.exe`. Trên macOS và Linux nó không có đuôi.')}
${x.loi()}
${x.p('**Link error.** The code below is correct C, line by line. It promises a function `cube`, but nobody wrote it. Compiling succeeds; joining the pieces fails.', '**Lỗi liên kết (link error).** Đoạn dưới đúng cú pháp từng dòng. Nó hứa là có hàm `cube`, nhưng không ai viết hàm đó. Bước biên dịch qua được, bước ghép lại thì hỏng.')}
${x.err('12-lk', R`
#include <stdio.h>

int cube(int n);

int main(void) {
    printf("%d\n", cube(3));
    return 0;
}
`)}
${x.p('There is no line number, because the error is not on a line. Look for the name in quotes: `_cube` means the function `cube`. (On this machine the linker adds a `_`.) The name of the `.o` file changes on every run.', 'Không có số dòng, vì lỗi không nằm ở dòng nào. Hãy tìm cái tên trong dấu nháy: `_cube` chính là hàm `cube` (trên máy này trình liên kết thêm dấu `_`). Tên tệp `.o` mỗi lần chạy một khác.')}
${x.p('**Logic error.** Write `people > 5` instead of `people >= 5` and everything compiles, but a group of 5 pays the full price. No tool reports it. Only step 5 finds it.', '**Lỗi logic.** Viết `people > 5` thay cho `people >= 5` thì vẫn biên dịch trơn tru, nhưng nhóm 5 người phải trả đủ giá. Không công cụ nào báo. Chỉ bước 5 mới tìm ra.')}
${x.p('**Skipping steps 1 and 2.** Many beginners open the editor at once. When the program is wrong, they do not know if the idea is wrong or the typing is wrong.', '**Bỏ qua bước 1 và 2.** Nhiều người mới mở máy ra gõ ngay. Khi chương trình sai, họ không biết là sai ý tưởng hay sai lúc gõ.')}
${x.bt(
  { q: ['For "read a temperature in °C and print it in °F", write the input, the output and the rule.', 'Với bài "nhập nhiệt độ °C, in ra °F", hãy viết đầu vào, đầu ra và quy tắc tính.'], g: ['F = C × 9 / 5 + 32.', 'F = C × 9 / 5 + 32.'] },
  { q: ['Choose three test values for that program and write the expected answers first.', 'Chọn ba giá trị để thử chương trình đó và ghi trước đáp án mong đợi.'], s: ['For example 0 → 32, 100 → 212, −40 → −40.', 'Ví dụ 0 → 32, 100 → 212, −40 → −40.'] },
  { q: ['Say which step reports each problem: (a) a missing `}`; (b) a function that was promised but never written; (c) the total is 1 too big; (d) dividing by zero.', 'Mỗi vấn đề sau lộ ra ở bước nào: (a) thiếu `}`; (b) hàm đã hứa mà chưa viết; (c) tổng bị dư 1; (d) chia cho 0.'], s: ['(a) compiling, (b) linking, (c) testing only, (d) while the program runs.', '(a) biên dịch, (b) liên kết, (c) chỉ kiểm thử mới thấy, (d) trong lúc chương trình chạy.'] },
  { q: ['Change the ticket program: groups of 10 or more get 20% off. Which test values do you need now?', 'Sửa chương trình bán vé: nhóm từ 10 người được giảm 20%. Bây giờ cần thử những số nào?'], g: ['Check 10 or more first, then 5 or more. The new border is 10.', 'Kiểm tra từ 10 người trước, rồi mới tới từ 5 người. Mốc mới là 10.'], s: `<p>${t('Test 4, 5, 9, 10 and 0.', 'Thử 4, 5, 9, 10 và 0.')}</p>\n${x.run('12-bt4', R`
#include <stdio.h>

int main(void) {
    int people;
    printf("People: ");
    scanf("%d", &people);
    int total = people * 75000;
    if (people >= 10) {
        total = total - total / 5;
    } else if (people >= 5) {
        total = total - total / 10;
    }
    printf("Total: %d\n", total);
    return 0;
}
`, { nhap: ['10'] })}` },
)}
${x.may()}
`}));

export const b13 = bai((x, t) => ({
  mt: x.mt(
    ['name each part of a C program and say what it is for', 'gọi tên từng phần của một chương trình C và nói nó dùng để làm gì'],
    ['write the empty frame of a program from memory', 'viết lại khung chương trình rỗng mà không cần nhìn tài liệu'],
    ['predict the order in which the lines run', 'đoán đúng thứ tự các dòng được chạy'],
    ['fix a missing brace, a missing `#include` and a missing quote', 'sửa được lỗi thiếu ngoặc nhọn, thiếu `#include` và thiếu dấu nháy'],
  ),
  than: `
${x.h('The frame you will type every time', 'Bộ khung bạn sẽ gõ mỗi lần')}
${x.run('13-khung', R`
#include <stdio.h>

int main(void) {
    printf("Ready\n");
    return 0;
}
`)}
${x.p('Read it as a sentence: "Bring me the input/output tools. The program starts here. Print this. Everything is fine, stop."', 'Hãy đọc nó như một câu nói: "Lấy cho tôi bộ đồ nghề nhập/xuất. Chương trình bắt đầu ở đây. In dòng này. Mọi thứ ổn, dừng lại."')}
${x.tb([['Piece', 'Mảnh'], ['Meaning', 'Ý nghĩa']], [
  ['`#include <stdio.h>`', ['`stdio.h` is a **header** (tệp tiêu đề): a list of the tools for standard input/output. The line has no `;`, because it is an instruction for the preprocessor, not a C statement.', '`stdio.h` là một **tệp tiêu đề** (header): danh sách các công cụ nhập/xuất chuẩn. Dòng này không có `;`, vì nó là chỉ thị cho bước tiền xử lý, không phải câu lệnh C.']],
  ['`int main(void)`', ['the **main function**. `int` says it gives back a whole number. `void` says it takes nothing. `int main()` also works.', '**hàm main**. `int` nghĩa là nó trả về một số nguyên. `void` nghĩa là nó không nhận gì. Viết `int main()` cũng chạy.']],
  ['`{ … }`', ['a **block** (khối lệnh): where the function begins and ends', 'một **khối lệnh** (block): chỗ hàm bắt đầu và kết thúc']],
  ['`"Ready\\n"`', ['a **string** (chuỗi): text between double quotes. It is printed as it is, except the signs that start with `\\`', 'một **chuỗi** (string): chữ nằm giữa hai dấu nháy kép. In ra nguyên văn, trừ các dấu bắt đầu bằng `\\`']],
  ['`// …`, `/* … */`', ['**comments** (chú thích) for people. The compiler skips them', '**chú thích** (comment) cho người đọc. Trình biên dịch bỏ qua']],
])}
${x.h('Statements run from top to bottom', 'Câu lệnh chạy từ trên xuống dưới')}
${x.run('13-thu-tu', R`
#include <stdio.h>

int main(void) {
    int score = 8;
    printf("A: %d\n", score);
    score = score + 1;
    /* The next line prints two things:
       the new score and its double. */
    printf("B: %d\t%d\n", score, score * 2);
    // printf("C\n");
    printf("50%% \"done\"\n");
    return 0;
}
`)}
${x.tb([['Line', 'Dòng'], ['score', 'score'], ['On the screen', 'Trên màn hình'], ['Note', 'Ghi chú']], [
  ['4', '8', '', ['the variable is created with 8', 'tạo biến, đặt giá trị 8']],
  ['5', '8', 'A: 8', ['`%d` is replaced by the value of `score`', '`%d` được thay bằng giá trị của `score`']],
  ['6', '9', '', ['take 8, add 1, put 9 back', 'lấy 8, cộng 1, cất 9 trở lại']],
  ['9', '9', 'B: 9 … 18', ['two `%d`, two values, in the same order; `\\t` jumps to the next column', 'hai `%d`, hai giá trị, đúng thứ tự; `\\t` nhảy tới cột kế tiếp']],
  ['10', '9', '', ['a comment: nothing happens', 'là chú thích: không có gì xảy ra']],
  ['11', '9', '50% "done"', ['`%%` prints one %, `\\"` prints one quote', '`%%` in ra một dấu %, `\\"` in ra một dấu nháy']],
])}
${x.h('What return 0 is for', 'return 0 để làm gì')}
${x.p('The number after `return` in `main` goes back to the program that started yours. 0 means success; any other number means a problem. In a terminal you can see it with `echo $?`.', 'Con số sau `return` trong `main` được gửi về cho chương trình đã khởi động chương trình của bạn. 0 là thành công; số khác 0 là có vấn đề. Trong terminal, xem bằng lệnh `echo $?`.')}
${x.sh('13-return', { 'main.c': R`
int main(void) {
    return 3;
}
` }, ['clang -std=c11 -Wall -Wextra main.c -o app', './app; echo $?'])}
${x.loi()}
${x.p('**Missing `}`.** The compiler reaches the end of the file while the block is still open. The reported line is the end, but the note points at the `{` that has no partner.', '**Thiếu `}`.** Trình biên dịch đọc tới hết tệp mà khối lệnh vẫn còn mở. Dòng nó báo là cuối tệp, nhưng phần `note` chỉ vào dấu `{` chưa có cặp.')}
${x.err('13-ngoac', R`
#include <stdio.h>

int main(void) {
    printf("Hi\n");
    return 0;
`)}
${x.p('**Missing `#include`.** The compiler sees `printf` but has never heard of it.', '**Thiếu `#include`.** Trình biên dịch thấy `printf` mà chưa từng nghe tới.')}
${x.err('13-include', R`
int main(void) {
    printf("Hi\n");
    return 0;
}
`)}
${x.p('Here it is an `error`. Older compilers often give only a `warning` and still build the program. Do not rely on that: add the line it suggests.', 'Ở đây nó là `error`. Trình biên dịch đời cũ thường chỉ `warning` rồi vẫn tạo chương trình. Đừng dựa vào điều đó: hãy thêm đúng dòng nó gợi ý.')}
${x.p('**A quote that is never closed.** One missing `"` gives several messages. Fix the first one, then compile again.', '**Nháy mở mà không đóng.** Thiếu một dấu `"` có thể sinh ra vài lời báo. Sửa lời báo đầu tiên trước, rồi biên dịch lại.')}
${x.err('13-nhay', R`
#include <stdio.h>

int main(void) {
    printf("Hi\n);
    return 0;
}
`)}
${x.p('**`;` in the wrong place.** Writing `int main(void);` turns the function into a promise only. Never put `;` between the name of a function and its `{`.', '**Đặt `;` sai chỗ.** Viết `int main(void);` thì dòng đó chỉ còn là một lời hứa. Đừng bao giờ đặt `;` giữa tên hàm và dấu `{` của nó.')}
${x.bt(
  { q: ['Close this page and type the empty frame from memory. Compile it. Repeat until there are no errors on the first try.', 'Đóng trang này lại, tự gõ khung chương trình theo trí nhớ rồi biên dịch. Lặp lại tới khi lần đầu đã không có lỗi.'] },
  { q: ['What does `printf("A\\nB\\n\\nC\\n");` print? How many lines are there?', '`printf("A\\nB\\n\\nC\\n");` in ra gì? Có bao nhiêu dòng?'], g: ['Two `\\n` in a row leave one empty line.', 'Hai `\\n` liền nhau tạo ra một dòng trống.'], s: ['Four lines: A, B, an empty line, C.', 'Bốn dòng: A, B, một dòng trống, C.'] },
  { q: ['Print this exactly, with a single `printf` per line: `C:\\temp` and then `100% "OK"`.', 'In đúng hai dòng này, mỗi dòng một `printf`: `C:\\temp` rồi `100% "OK"`.'], g: ['A backslash is written twice in the string, and so is the percent sign.', 'Trong chuỗi, dấu gạch chéo ngược phải viết hai lần, dấu phần trăm cũng vậy.'], s: x.run('13-bt3', R`
#include <stdio.h>

int main(void) {
    printf("C:\\temp\n");
    printf("100%% \"OK\"\n");
    return 0;
}
`) },
  { q: ['This program has three errors. Find them by eye, then check with the compiler: `#include <stdio.h>` / `int Main(void) {` / `printf("Sum: %d\\n", 3 + 4)` / `return 0;` (nothing after it).', 'Chương trình này có ba lỗi. Tìm bằng mắt trước, rồi nhờ trình biên dịch kiểm: `#include <stdio.h>` / `int Main(void) {` / `printf("Sum: %d\\n", 3 + 4)` / `return 0;` (sau đó không còn gì).'], s: ['`Main` must be `main`; a `;` is missing after `printf(…)`; the closing `}` is missing.', '`Main` phải là `main`; thiếu `;` sau `printf(…)`; thiếu dấu `}` đóng.'] },
)}
${x.may()}
`}));
