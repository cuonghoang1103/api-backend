/** PRF192 · phần đọc viết tay cho bài 6.1, 6.2, 6.3 (27/12/2026). */
import { bai, R } from './_c.mjs';

export const b61 = bai((x, t) => ({
  mt: x.mt(
    ['explain address, pointer, `&` and `*` in your own words', 'tự giải thích được địa chỉ, con trỏ, `&` và `*`'],
    ['trace a program that reads and writes through a pointer', 'chạy tay chương trình đọc và ghi qua con trỏ'],
    ['tell the two meanings of `*` apart', 'phân biệt hai ý nghĩa của dấu `*`'],
    ['avoid the two dangerous pointers: uninitialized and `NULL`', 'tránh hai loại con trỏ nguy hiểm: chưa khởi tạo và `NULL`'],
  ),
  than: `
${x.h('House numbers', 'Số nhà')}
${x.p('Memory is a very long street; every byte is a house with a number. The number is the **address** (địa chỉ). A variable is a house with a name on the door. A **pointer** (con trỏ) is a piece of paper on which you write a house number. The paper is not the house. But with the paper you can walk to the house, look inside, or change what is inside.', 'Bộ nhớ là một con phố rất dài; mỗi byte là một căn nhà có số. Con số đó là **địa chỉ** (address). Biến là căn nhà có treo bảng tên. **Con trỏ** (pointer) là một mảnh giấy ghi số nhà. Mảnh giấy không phải căn nhà. Nhưng cầm mảnh giấy, bạn đi tới được căn nhà đó, xem bên trong, hoặc thay đổi thứ bên trong.')}
${x.run('61-xem', R`
#include <stdio.h>

int main(void) {
    int n = 5;
    int *p = &n;
    printf("n   = %d\n", n);
    printf("&n  = %p\n", (void *)&n);
    printf("p   = %p\n", (void *)p);
    printf("*p  = %d\n", *p);
    printf("sizeof p = %zu\n", sizeof p);
    return 0;
}
`)}
${x.p('`%p` prints an address in base 16. Your numbers will be different, and they change from one run to the next. What does not change: `&n` and `p` are equal. A pointer takes 8 bytes on a 64-bit system, whatever it points to.', '`%p` in địa chỉ ở hệ 16. Số trên máy bạn sẽ khác, và mỗi lần chạy lại đổi. Điều không đổi là `&n` và `p` bằng nhau. Trên hệ 64 bit, một con trỏ chiếm 8 byte, dù nó trỏ tới kiểu gì.')}
${x.h('The two meanings of *', 'Hai ý nghĩa của dấu *')}
${x.tb([['Where', 'Ở đâu'], ['Example', 'Ví dụ'], ['Read it as', 'Đọc là']], [
  [['in a declaration', 'trong khai báo'], '`int *p;`', ['p is a pointer to an int', 'p là con trỏ tới một int']],
  [['in an expression', 'trong biểu thức'], '`*p = 9;`', ['the thing p points to becomes 9', 'thứ mà p trỏ tới trở thành 9']],
])}
${x.h('Traced example with two variables', 'Ví dụ chạy tay với hai biến')}
${x.run('61-hai', R`
#include <stdio.h>

int main(void) {
    int a = 10, b = 20;
    int *p = &a;
    *p = *p + 1;
    p = &b;
    *p = *p * 2;
    a = *p;
    printf("a = %d, b = %d\n", a, b);
    return 0;
}
`)}
${x.tb([['After line', 'Sau dòng'], 'a', 'b', ['p points to', 'p trỏ tới'], ['What happened', 'Điều vừa xảy ra']], [
  ['5', '10', '20', 'a', ['the paper gets the address of a', 'mảnh giấy ghi địa chỉ của a']],
  ['6', '**11**', '20', 'a', ['go to a: read 10, write 11', 'đi tới a: đọc 10, ghi 11']],
  ['7', '11', '20', '**b**', ['the paper changes; a and b do not', 'chỉ mảnh giấy đổi; a và b không đổi']],
  ['8', '11', '**40**', 'b', ['go to b: read 20, write 40', 'đi tới b: đọc 20, ghi 40']],
  ['9', '**40**', '40', 'b', ['read b, store the value in a', 'đọc b, cất giá trị vào a']],
])}
${x.p('Compare lines 6 and 7. `*p = …` changes the house. `p = …` changes the paper. Most pointer mistakes are a mix-up of these two.', 'Hãy so dòng 6 và dòng 7. `*p = …` là đổi thứ trong nhà. `p = …` là đổi mảnh giấy. Phần lớn lỗi con trỏ là do lẫn hai việc này.')}
${x.loi()}
${x.p('**Using a pointer that points nowhere.** `NULL` means "no address". Following it is undefined behaviour; here the sanitizer describes it.', '**Dùng con trỏ không trỏ tới đâu.** `NULL` nghĩa là "không có địa chỉ". Đi theo nó là hành vi không xác định; ở đây sanitizer mô tả lại.')}
${x.san('61-null', R`
#include <stdio.h>

int main(void) {
    int *p = NULL;
    printf("before\n");
    printf("%d\n", *p);
    return 0;
}
`)}
${x.p('Without the sanitizer the usual message on macOS and Linux is "Segmentation fault". Test first: `if (p != NULL)`.', 'Không bật sanitizer thì trên macOS và Linux thường thấy "Segmentation fault". Hãy kiểm tra trước: `if (p != NULL)`.')}
${x.p('**A pointer that was never set.** `int *p; *p = 3;` writes to an unknown house. The compiler warns.', '**Con trỏ chưa hề được gán.** `int *p; *p = 3;` là ghi vào một căn nhà không rõ của ai. Trình biên dịch có cảnh báo.')}
${x.err('61-chua', R`
int main(void) {
    int *p;
    *p = 3;
    return 0;
}
`)}
${x.p('**Forgetting `&`.** `int *p = n;` stores the value 5 as if it were an address.', '**Quên `&`.** `int *p = n;` lấy giá trị 5 làm địa chỉ.')}
${x.err('61-va', R`
int main(void) {
    int n = 5;
    int *p = n;
    return *p;
}
`)}
${x.p('**`int *a, b;`** makes `a` a pointer and `b` an ordinary `int`. For two pointers write `int *a, *b;`.', '**`int *a, b;`** thì `a` là con trỏ còn `b` là `int` thường. Muốn hai con trỏ, viết `int *a, *b;`.')}
${x.bt(
  { q: ['`int x = 3; int *p = &x; int y = *p; *p = 8;` What are `x` and `y`?', '`int x = 3; int *p = &x; int y = *p; *p = 8;` `x` và `y` bằng mấy?'], g: ['`y = *p` copies the value at that moment.', '`y = *p` chép giá trị ngay lúc đó.'], s: ['x = 8, y = 3.', 'x = 8, y = 3.'] },
  { q: ['Which are correct for `int n; double d; int *p;`: `p = &n;`, `p = n;`, `*p = &n;`, `p = &d;`?', 'Với `int n; double d; int *p;`, câu nào đúng: `p = &n;`, `p = n;`, `*p = &n;`, `p = &d;`?'], s: ['Only `p = &n;`. The second stores a value as an address, the third stores an address in an `int`, the fourth has the wrong type.', 'Chỉ `p = &n;`. Câu hai lấy giá trị làm địa chỉ, câu ba cất địa chỉ vào một `int`, câu bốn sai kiểu.'] },
  { q: ['Using only pointers `pa` and `pb`, swap the values of `a` and `b` inside `main`. Make a table.', 'Chỉ dùng con trỏ `pa` và `pb`, đổi chỗ giá trị của `a` và `b` ngay trong `main`. Lập bảng theo dõi.'], s: x.run('61-bt3', R`
#include <stdio.h>

int main(void) {
    int a = 1, b = 2;
    int *pa = &a, *pb = &b;
    int temp = *pa;
    *pa = *pb;
    *pb = temp;
    printf("a = %d, b = %d\n", a, b);
    return 0;
}
`) },
  { q: ['Make one pointer point to the larger of two variables, then set that variable to 0 through the pointer.', 'Cho một con trỏ trỏ tới biến lớn hơn trong hai biến, rồi đặt biến đó về 0 qua con trỏ.'], s: x.run('61-bt4', R`
#include <stdio.h>

int main(void) {
    int a = 14, b = 9;
    int *big = &a;
    if (b > a) big = &b;
    *big = 0;
    printf("a = %d, b = %d\n", a, b);
    return 0;
}
`) },
)}
${x.mayS()}
`}));

export const b62 = bai((x, t) => ({
  mt: x.mt(
    ['write a function that changes a variable of the caller', 'viết hàm thay đổi được biến của nơi gọi'],
    ['trace `swap` and explain why the version without pointers fails', 'chạy tay hàm `swap` và giải thích vì sao bản không dùng con trỏ lại hỏng'],
    ['return more than one result from a function', 'trả về nhiều hơn một kết quả từ một hàm'],
    ['decide when a parameter should be a pointer', 'biết khi nào tham số nên là con trỏ'],
  ),
  than: `
${x.p('A precise word: C always passes by value (truyền theo giá trị). When you pass `&n`, the **address** is copied. The copy still leads to the same house, so the function can change `n`. People call this "pass by reference" (truyền theo tham chiếu), and so does this course.', 'Nói cho chính xác: C luôn truyền theo giá trị (pass by value). Khi bạn truyền `&n`, thứ được sao chép là **địa chỉ**. Bản sao đó vẫn dẫn tới đúng căn nhà ấy, nên hàm đổi được `n`. Mọi người, và cả khoá này, gọi cách làm đó là "truyền theo tham chiếu" (pass by reference).')}
${x.h('Two swaps side by side', 'Hai hàm đổi chỗ đặt cạnh nhau')}
${x.run('62-swap', R`
#include <stdio.h>

void swapWrong(int a, int b) {
    int t = a; a = b; b = t;
}

void swapRight(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

int main(void) {
    int x = 3, y = 8;
    swapWrong(x, y);
    printf("after swapWrong: %d %d\n", x, y);
    swapRight(&x, &y);
    printf("after swapRight: %d %d\n", x, y);
    return 0;
}
`)}
${x.p('Trace of `swapRight(&x, &y)`:', 'Chạy tay `swapRight(&x, &y)`:')}
${x.tb([['Line', 'Dòng'], 't', ['x (through *a)', 'x (qua *a)'], ['y (through *b)', 'y (qua *b)']], [[['on entry', 'lúc vào'], '–', '3', '8'], ['`int t = *a;`', '3', '3', '8'], ['`*a = *b;`', '3', '**8**', '8'], ['`*b = t;`', '3', '8', '**3**']])}
${x.p('In `swapWrong`, `a` and `b` are two new variables holding copies of 3 and 8. They are exchanged perfectly, and then thrown away.', 'Trong `swapWrong`, `a` và `b` là hai biến mới, chứa bản sao của 3 và 8. Chúng được đổi chỗ đúng, rồi bị vứt đi.')}
${x.h('More than one result', 'Trả về nhiều kết quả')}
${x.p('`return` gives back one value. For two or more, the caller passes addresses where the results should be written. You already know such a function: `scanf`. Its own return value is used to say whether things went well, and yours can do the same.', '`return` chỉ đưa về một giá trị. Cần hai trở lên thì nơi gọi truyền địa chỉ của chỗ cần ghi kết quả. Bạn đã quen một hàm như vậy: `scanf`. Giá trị nó trả về được dùng để báo mọi việc có ổn không, và hàm của bạn cũng làm được vậy.')}
${x.run('62-chia', R`
#include <stdio.h>

// returns 1 if it worked, 0 if b is zero ||| trả 1 nếu làm được, 0 nếu b bằng 0
int divide(int a, int b, int *quotient, int *remainder) {
    if (b == 0) return 0;
    *quotient = a / b;
    *remainder = a % b;
    return 1;
}

int main(void) {
    int q, r;
    if (divide(17, 5, &q, &r)) printf("17 = 5 * %d + %d\n", q, r);
    if (!divide(17, 0, &q, &r)) printf("cannot divide by zero\n");
    return 0;
}
`)}
${x.h('Pointer or not?', 'Có cần con trỏ không?')}
${x.tb([['The function…', 'Hàm…'], ['Parameter', 'Tham số']], [
  [['only reads a number', 'chỉ đọc một con số'], '`int n`'],
  [['must change the caller\'s variable', 'phải đổi biến của nơi gọi'], '`int *n`'],
  [['gives one result', 'cho một kết quả'], ['no pointer; use `return`', 'không cần con trỏ; dùng `return`']],
  [['gives several results', 'cho nhiều kết quả'], ['one pointer per extra result', 'mỗi kết quả thêm là một con trỏ']],
])}
${x.loi()}
${x.p('**Passing the value to a function that wants an address.**', '**Truyền giá trị cho hàm đang cần địa chỉ.**')}
${x.err('62-thieu', R`
void addOne(int *x) {
    *x = *x + 1;
}

int main(void) {
    int n = 5;
    addOne(n);
    return n;
}
`)}
${x.p('**`*x++` does not add 1 to the value.** `++` is stronger than `*`: the pointer moves, the value stays. Write `(*x)++` or `*x += 1`.', '**`*x++` không cộng 1 vào giá trị.** `++` mạnh hơn `*`: con trỏ dời đi, còn giá trị giữ nguyên. Hãy viết `(*x)++` hoặc `*x += 1`.')}
${x.err('62-cong', R`
#include <stdio.h>

void addOne(int *x) {
    *x++;
}

int main(void) {
    int n = 5;
    addOne(&n);
    printf("%d\n", n);
    return 0;
}
`, { chay: true })}
${x.p('**Writing `&` again inside the function.** In a function with `int *p`, call `scanf("%d", p)`. `p` is already an address; `&p` would be the address of the paper itself.', '**Viết thêm `&` trong hàm.** Trong hàm có `int *p`, gọi `scanf("%d", p)`. `p` đã là địa chỉ; `&p` lại là địa chỉ của chính mảnh giấy.')}
${x.bt(
  { q: ['Write `void doubleIt(int *n)` that doubles a variable.', 'Viết `void doubleIt(int *n)` làm một biến tăng gấp đôi.'], s: ['Body: `*n = *n * 2;`. Call: `doubleIt(&x);`.', 'Thân hàm: `*n = *n * 2;`. Gọi: `doubleIt(&x);`.'] },
  { q: ['Write `void toHM(int minutes, int *h, int *m)`: 135 minutes gives h = 2, m = 15.', 'Viết `void toHM(int minutes, int *h, int *m)`: 135 phút cho h = 2, m = 15.'], s: ['`*h = minutes / 60; *m = minutes % 60;`', '`*h = minutes / 60; *m = minutes % 60;`'] },
  { q: ['Write `void readPositive(int *n)` that asks until the number is greater than 0.', 'Viết `void readPositive(int *n)` hỏi tới khi số nhập vào lớn hơn 0.'], g: ['Inside: `scanf("%d", n)` without `&`, and test `*n`.', 'Bên trong: `scanf("%d", n)` không có `&`, và kiểm tra `*n`.'], s: x.run('62-bt3', R`
#include <stdio.h>

void readPositive(int *n) {
    do {
        printf("Positive number: ");
        scanf("%d", n);
    } while (*n <= 0);
}

int main(void) {
    int n;
    readPositive(&n);
    printf("Got %d\n", n);
    return 0;
}
`, { nhap: ['-4', '6'] }) },
  { q: ['Write `void sort3(int *a, int *b, int *c)` that puts three variables in increasing order, using `swap`.', 'Viết `void sort3(int *a, int *b, int *c)` xếp ba biến theo thứ tự tăng dần, có dùng `swap`.'], g: ['Inside `sort3`, `a` is already an address, so the call is `swap(a, b)`.', 'Trong `sort3`, `a` đã là địa chỉ, nên gọi `swap(a, b)`.'], s: x.run('62-bt4', R`
#include <stdio.h>

void swap(int *a, int *b) {
    int t = *a; *a = *b; *b = t;
}

void sort3(int *a, int *b, int *c) {
    if (*a > *b) swap(a, b);
    if (*b > *c) swap(b, c);
    if (*a > *b) swap(a, b);
}

int main(void) {
    int x = 9, y = 4, z = 1;
    sort3(&x, &y, &z);
    printf("%d %d %d\n", x, y, z);
    return 0;
}
`) },
)}
${x.mayS()}
`}));

export const b63 = bai((x, t) => ({
  mt: x.mt(
    ['ask for memory whose size is known only while the program runs', 'xin vùng nhớ mà kích thước chỉ biết lúc chương trình chạy'],
    ['follow the four steps: ask, check, use, give back', 'làm đủ bốn bước: xin, kiểm tra, dùng, trả'],
    ['read a sanitizer report for three memory mistakes', 'đọc được báo cáo sanitizer cho ba lỗi bộ nhớ'],
  ),
  than: `
${x.h('Why not just a big array?', 'Sao không khai báo luôn một mảng thật lớn?')}
${x.p('`int a[1000]` wastes memory for 3 students and is too small for 1001. With `malloc` you ask for exactly what you need, after the user has told you how many. The memory comes from an area called the **heap** (vùng nhớ động). It stays yours until you call `free`, even after the function has ended.', '`int a[1000]` thì lãng phí khi chỉ có 3 sinh viên, và thiếu khi có 1001. Với `malloc` bạn xin đúng số cần, sau khi người dùng cho biết có bao nhiêu. Vùng nhớ này lấy từ nơi gọi là **heap** (vùng nhớ động). Nó là của bạn cho tới khi gọi `free`, kể cả khi hàm đã kết thúc.')}
${x.run('63-mang', R`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    printf("How many? ");
    if (scanf("%d", &n) != 1 || n <= 0) return 0;

    int *a = malloc(n * sizeof(int));      // 1 ask ||| 1 xin
    if (a == NULL) {                       // 2 check ||| 2 kiểm tra
        printf("Not enough memory\n");
        return 1;
    }
    int sum = 0;
    for (int i = 0; i < n; i++) {          // 3 use ||| 3 dùng
        a[i] = (i + 1) * 10;
        sum += a[i];
    }
    printf("last = %d, sum = %d\n", a[n - 1], sum);
    free(a);                               // 4 give back ||| 4 trả lại
    a = NULL;
    return 0;
}
`, { nhap: ['3'] })}
${x.tb([['Moment', 'Thời điểm'], 'a', ['On the heap', 'Trên heap'], 'sum'], [
  [['after `malloc`', 'sau `malloc`'], ['address of 12 bytes', 'địa chỉ của 12 byte'], '? ? ?', '–'],
  ['i = 0', ['same', 'như cũ'], '10 ? ?', '10'], ['i = 1', ['same', 'như cũ'], '10 20 ?', '30'], ['i = 2', ['same', 'như cũ'], '10 20 30', '60'],
  [['after `free`', 'sau `free`'], ['still the old address', 'vẫn là địa chỉ cũ'], ['no longer yours', 'không còn là của bạn'], '60'],
  [['after `a = NULL`', 'sau `a = NULL`'], 'NULL', '', '60'],
])}
${x.p('`malloc` counts **bytes**, so you multiply by `sizeof(int)`. It does not clear the memory: the boxes hold garbage until you write to them. `calloc(n, sizeof(int))` does the same and fills everything with 0. In C the cast `(int*)` before `malloc` is optional.', '`malloc` tính bằng **byte**, nên phải nhân với `sizeof(int)`. Nó không dọn sạch vùng nhớ: các ô chứa giá trị rác tới khi bạn ghi vào. `calloc(n, sizeof(int))` cũng xin như vậy nhưng điền sẵn 0. Trong C, phép ép kiểu `(int*)` trước `malloc` viết cũng được, không viết cũng được.')}
${x.h('A function that creates an array', 'Hàm tạo ra một mảng')}
${x.run('63-ham', R`
#include <stdio.h>
#include <stdlib.h>

// the caller must call free ||| nơi gọi phải gọi free
int *makeSquares(int n) {
    int *a = malloc(n * sizeof(int));
    if (a == NULL) return NULL;
    for (int i = 0; i < n; i++) a[i] = i * i;
    return a;
}

int main(void) {
    int *sq = makeSquares(6);
    if (sq == NULL) return 1;
    for (int i = 0; i < 6; i++) printf("%d ", sq[i]);
    printf("\n");
    free(sq);
    return 0;
}
`)}
${x.p('An ordinary local array could not be returned like this: it disappears with the function. Heap memory survives. Write in a comment who has to call `free`.', 'Mảng cục bộ bình thường không trả về được như vậy, vì nó mất cùng với hàm. Vùng nhớ trên heap thì còn. Hãy ghi chú rõ ai là người phải gọi `free`.')}
${x.loi()}
${x.p('All three programs below have undefined behaviour. Without the sanitizer they may seem to work, which is what makes them dangerous. Addresses in the reports change on every run.', 'Cả ba chương trình dưới đây đều có hành vi không xác định. Không bật sanitizer thì chúng có thể trông như vẫn chạy đúng, và đó mới là chỗ nguy hiểm. Các địa chỉ trong báo cáo mỗi lần chạy một khác.')}
${x.p('**Writing past the end.** 3 boxes are numbered 0, 1, 2.', '**Ghi quá cuối vùng nhớ.** 3 ô được đánh số 0, 1, 2.')}
${x.san('63-tran', R`
#include <stdlib.h>

int main(void) {
    int *a = malloc(3 * sizeof(int));
    if (a == NULL) return 1;
    a[3] = 7;
    free(a);
    return 0;
}
`)}
${x.p('Read it from the top: what (`heap-buffer-overflow`), which action (`WRITE of size 4`: one `int`), where (`main.c:6`), and at the end which block (12 bytes, asked for at line 4).', 'Đọc từ trên xuống: lỗi gì (`heap-buffer-overflow`, tràn vùng nhớ heap), đang làm gì (`WRITE of size 4`: ghi một `int`), ở đâu (`main.c:6`), và cuối cùng là vùng nào (12 byte, xin ở dòng 4).')}
${x.p('**Using after `free`.**', '**Dùng sau khi đã `free`.**')}
${x.san('63-sau', R`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *a = malloc(sizeof(int));
    if (a == NULL) return 1;
    *a = 5;
    free(a);
    printf("%d\n", *a);
    return 0;
}
`)}
${x.p('**Freeing twice.** Setting the pointer to `NULL` after `free` protects you, because `free(NULL)` does nothing.', '**Trả hai lần.** Gán con trỏ về `NULL` sau `free` sẽ bảo vệ bạn, vì `free(NULL)` không làm gì cả.')}
${x.san('63-hai', R`
#include <stdlib.h>

int main(void) {
    int *a = malloc(sizeof(int));
    free(a);
    free(a);
    return 0;
}
`)}
${x.p('**Forgetting `free`** gives no error at all. The memory is simply never returned (memory leak, rò rỉ bộ nhớ). Lesson N2.1 shows a tool that finds it.', '**Quên `free`** thì không có lỗi nào hiện ra. Vùng nhớ chỉ đơn giản là không bao giờ được trả (rò rỉ bộ nhớ, memory leak). Bài N2.1 giới thiệu một công cụ tìm ra nó.')}
${x.bt(
  { q: ['How many bytes do these ask for: `malloc(10 * sizeof(double))`, `malloc(10)`, `malloc(5 * sizeof(char))`?', 'Các lệnh sau xin bao nhiêu byte: `malloc(10 * sizeof(double))`, `malloc(10)`, `malloc(5 * sizeof(char))`?'], s: ['80, 10, 5.', '80, 10, 5.'] },
  { q: ['Read n real marks into heap memory, print the average, free the memory.', 'Nhập n điểm thực vào vùng nhớ heap, in trung bình, trả lại vùng nhớ.'], g: ['`double *m = malloc(n * sizeof(double));` and `scanf("%lf", &m[i])`.', '`double *m = malloc(n * sizeof(double));` và `scanf("%lf", &m[i])`.'], s: x.run('63-bt2', R`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    printf("n = ");
    if (scanf("%d", &n) != 1 || n <= 0) return 0;
    double *m = malloc(n * sizeof(double));
    if (m == NULL) return 1;
    double sum = 0;
    for (int i = 0; i < n; i++) {
        scanf("%lf", &m[i]);
        sum += m[i];
    }
    printf("average = %.2f\n", sum / n);
    free(m);
    return 0;
}
`, { nhap: ['3', '7 8.5 6'] }) },
  { q: ['Find the mistake: `int *a = malloc(n); a = malloc(2 * n * sizeof(int)); free(a);`', 'Tìm chỗ sai: `int *a = malloc(n); a = malloc(2 * n * sizeof(int)); free(a);`'], s: ['Two mistakes. The first `malloc` forgot `sizeof(int)`. And its address is overwritten, so that block can never be freed.', 'Có hai chỗ. Lệnh `malloc` đầu quên `sizeof(int)`. Và địa chỉ của nó bị ghi đè, nên vùng đó không bao giờ trả lại được nữa.'] },
  { q: ['Write `int *copyArray(const int *a, int n)` that returns a new copy. Show that changing the copy leaves the original alone.', 'Viết `int *copyArray(const int *a, int n)` trả về một bản sao mới. Chứng minh sửa bản sao thì bản gốc không đổi.'], s: x.run('63-bt4', R`
#include <stdio.h>
#include <stdlib.h>

int *copyArray(const int *a, int n) {
    int *b = malloc(n * sizeof(int));
    if (b == NULL) return NULL;
    for (int i = 0; i < n; i++) b[i] = a[i];
    return b;
}

int main(void) {
    int a[3] = {1, 2, 3};
    int *b = copyArray(a, 3);
    if (b == NULL) return 1;
    b[0] = 99;
    printf("a[0] = %d, b[0] = %d\n", a[0], b[0]);
    free(b);
    return 0;
}
`) },
)}
${x.mayS()}
`}));
