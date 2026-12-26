/** PRF192 · phần đọc viết tay cho bài 8.1, 8.2, 8.3, 8.4 và Workshop 3 (27/12/2026). */
import { bai, R } from './_c.mjs';

export const b81 = bai((x, t) => ({
  mt: x.mt(
    ['declare an array, fill it and walk through it with a loop', 'khai báo mảng, điền dữ liệu và duyệt bằng vòng lặp'],
    ['find the sum, the largest value and its position', 'tính tổng, tìm giá trị lớn nhất và vị trí của nó'],
    ['pass an array to a function together with its length', 'truyền mảng vào hàm kèm theo số phần tử'],
    ['recognise and avoid an out-of-bounds access', 'nhận ra và tránh việc truy cập ra ngoài mảng'],
  ),
  than: `
${x.h('One name for many boxes', 'Một cái tên cho nhiều ô')}
${x.p('Thirty marks would need thirty variables: m1, m2, … and no loop could go through them. An **array** (mảng) is one name for a row of boxes of the same type. The number in brackets, the **index** (chỉ số), says which box. It can be a variable, and that is what makes loops possible.', 'Ba mươi điểm số sẽ cần ba mươi biến: m1, m2, … và không vòng lặp nào đi qua chúng được. **Mảng** (array) là một cái tên chung cho một dãy ô cùng kiểu. Con số trong ngoặc vuông, gọi là **chỉ số** (index), cho biết ô nào. Chỉ số có thể là một biến, và nhờ vậy mới dùng được vòng lặp.')}
${x.tb([['Written', 'Cách viết'], ['Meaning', 'Ý nghĩa']], [
  ['`int a[5];`', ['5 boxes, contents unknown', '5 ô, bên trong chưa biết là gì']], ['`int a[5] = {1, 2};`', ['1, 2, then 0, 0, 0: the rest is filled with 0', '1, 2, rồi 0, 0, 0: phần còn lại được điền 0']], ['`int a[] = {4, 7, 9};`', ['the compiler counts: 3 boxes', 'trình biên dịch tự đếm: 3 ô']], ['`a[2] = 8;`', ['put 8 in the **third** box', 'cất 8 vào ô **thứ ba**']],
])}
${x.p('Why start at 0? The index is the distance from the beginning. The first box is 0 steps away.', 'Vì sao bắt đầu từ 0? Chỉ số là khoảng cách tính từ đầu dãy. Ô đầu tiên cách đầu dãy 0 bước.')}
${x.h('Traced example: the largest and where it is', 'Ví dụ chạy tay: số lớn nhất và vị trí của nó')}
${x.run('81-max', R`
#include <stdio.h>

int main(void) {
    int a[] = {12, 45, 7, 45, 30};
    int n = sizeof a / sizeof a[0];
    int pos = 0;
    for (int i = 1; i < n; i++) {
        if (a[i] > a[pos]) pos = i;
    }
    printf("n = %d, max = %d at index %d\n", n, a[pos], pos);
    return 0;
}
`)}
${x.tb(['i', '`a[i]`', '`a[pos]`', '`a[i] > a[pos]`', 'pos'], [[['before', 'trước vòng lặp'], '', '12', '', '0'], ['1', '45', '12', ['true', 'đúng'], '**1**'], ['2', '7', '45', ['false', 'sai'], '1'], ['3', '45', '45', ['false: equal is not greater', 'sai: bằng thì không phải lớn hơn'], '1'], ['4', '30', '45', ['false', 'sai'], '1']])}
${x.p('We keep the **position**, not the value: from the position you can always get the value, but not the other way round. The length formula divides the size of the whole array (20 bytes) by the size of one box (4 bytes).', 'Ta giữ **vị trí**, không giữ giá trị: có vị trí thì lấy được giá trị, còn ngược lại thì không. Công thức độ dài lấy kích thước cả mảng (20 byte) chia cho kích thước một ô (4 byte).')}
${x.h('Arrays and functions', 'Mảng và hàm')}
${x.run('81-ham', R`
#include <stdio.h>

void addBonus(int a[], int n, int bonus) {
    for (int i = 0; i < n; i++) a[i] += bonus;
}

void printArray(const int a[], int n) {
    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\n");
}

int main(void) {
    int marks[4] = {5, 7, 6, 8};
    addBonus(marks, 4, 1);
    printArray(marks, 4);
    return 0;
}
`)}
${x.p('The function changed the original. An array is not copied: the function receives the address of its first box. For the same reason the function does not know the length, so you must pass `n`. `const` is a promise: "I only read".', 'Hàm đã đổi mảng gốc. Mảng không bị sao chép: hàm nhận địa chỉ của ô đầu tiên. Cũng vì thế hàm không biết mảng dài bao nhiêu, nên bạn phải truyền `n`. `const` là một lời hứa: "tôi chỉ đọc".')}
${x.loi()}
${x.p('**Going one box too far.** `i <= n` instead of `i < n`. This is undefined behaviour: C itself does not check. The sanitizer does.', '**Đi quá một ô.** Viết `i <= n` thay cho `i < n`. Đây là hành vi không xác định: bản thân C không kiểm tra. Sanitizer thì có.')}
${x.san('81-tran', R`
#include <stdio.h>

int main(void) {
    int a[3] = {10, 20, 30};
    int sum = 0;
    for (int i = 0; i <= 3; i++) sum += a[i];
    printf("%d\n", sum);
    return 0;
}
`)}
${x.p('`index 3 out of bounds for type \'int[3]\'`: box number 3 of an array that has only 0, 1, 2.', '`index 3 out of bounds for type \'int[3]\'`: ô số 3 của một mảng chỉ có 0, 1, 2.')}
${x.p('**Using `sizeof` inside the function.** There `a` is a pointer, so you get the size of an address.', '**Dùng `sizeof` bên trong hàm.** Ở đó `a` là con trỏ, nên bạn nhận được kích thước của một địa chỉ.')}
${x.err('81-sizeof', R`
#include <stdio.h>

void show(int a[]) {
    printf("%zu\n", sizeof a / sizeof a[0]);
}

int main(void) {
    int a[10] = {0};
    show(a);
    return 0;
}
`, { chay: true })}
${x.p('**Copying with `=`.** `b = a;` does not compile for arrays. Copy box by box in a loop.', '**Chép mảng bằng `=`.** Với mảng, `b = a;` không biên dịch được. Hãy chép từng ô trong vòng lặp.')}
${x.err('81-gan', R`
int main(void) {
    int a[3] = {1, 2, 3};
    int b[3];
    b = a;
    return b[0];
}
`)}
${x.bt(
  { q: ['For `int a[6] = {3, 1, 4};` what are `a[1]`, `a[3]`, `a[5]`? Is `a[6]` allowed?', 'Với `int a[6] = {3, 1, 4};` thì `a[1]`, `a[3]`, `a[5]` bằng mấy? Có được dùng `a[6]` không?'], s: ['1, 0, 0. `a[6]` is outside the array.', '1, 0, 0. `a[6]` nằm ngoài mảng.'] },
  { q: ['Read n whole numbers (n ≤ 100), then print them in reverse order.', 'Nhập n số nguyên (n ≤ 100), rồi in theo thứ tự ngược lại.'], g: ['The last index is `n - 1`.', 'Chỉ số cuối là `n - 1`.'], s: x.run('81-bt2', R`
#include <stdio.h>

int main(void) {
    int a[100], n;
    printf("n = ");
    scanf("%d", &n);
    if (n < 1 || n > 100) return 0;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    for (int i = n - 1; i >= 0; i--) printf("%d ", a[i]);
    printf("\n");
    return 0;
}
`, { nhap: ['4', '3 9 2 6'] }) },
  { q: ['Write `int countAbove(const int a[], int n, int limit)`.', 'Viết `int countAbove(const int a[], int n, int limit)` đếm số phần tử lớn hơn `limit`.'], g: ['A counter from 0, one `if` in the loop.', 'Biến đếm từ 0, một `if` trong vòng lặp.'] },
  { q: ['Reverse an array in place, without a second array.', 'Đảo ngược một mảng ngay tại chỗ, không dùng mảng thứ hai.'], g: ['Swap the first with the last, the second with the one before last, and stop in the middle.', 'Đổi chỗ ô đầu với ô cuối, ô thứ hai với ô áp chót, dừng ở giữa.'], s: x.run('81-bt4', R`
#include <stdio.h>

int main(void) {
    int a[] = {1, 2, 3, 4, 5};
    int n = 5;
    for (int i = 0; i < n / 2; i++) {
        int t = a[i];
        a[i] = a[n - 1 - i];
        a[n - 1 - i] = t;
    }
    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\n");
    return 0;
}
`) },
)}
${x.mayS()}
`}));

export const b82 = bai((x, t) => ({
  mt: x.mt(
    ['picture a matrix as rows and columns and find a cell by its two indexes', 'hình dung ma trận thành hàng và cột, tìm một ô qua hai chỉ số'],
    ['write the two nested loops from memory', 'tự viết hai vòng lặp lồng nhau'],
    ['compute row totals, column totals and a transpose', 'tính tổng hàng, tổng cột và chuyển vị'],
    ['pass a matrix to a function', 'truyền ma trận vào hàm'],
  ),
  than: `
${x.h('Two indexes: row first, column second', 'Hai chỉ số: hàng trước, cột sau')}
${x.p('`m[1][2]` means row 1, column 2, counting from 0: the second row, third column. It is like a seat in a cinema: first the row, then the seat.', '`m[1][2]` là hàng 1, cột 2, đếm từ 0: tức hàng thứ hai, cột thứ ba. Giống số ghế trong rạp phim: đọc hàng trước, rồi mới tới ghế.')}
${x.tb(['', ['column 0', 'cột 0'], ['column 1', 'cột 1'], ['column 2', 'cột 2']], [[['row 0', 'hàng 0'], '`m[0][0]`', '`m[0][1]`', '`m[0][2]`'], [['row 1', 'hàng 1'], '`m[1][0]`', '`m[1][1]`', '`m[1][2]`']])}
${x.p('In memory there is no table, only one long row: all of row 0, then all of row 1. This order is called **row-major** (ưu tiên theo hàng). So cell `m[i][j]` is number `i * columns + j` in the line.', 'Trong bộ nhớ không có cái bảng nào, chỉ có một dãy dài: hết hàng 0 rồi tới hàng 1. Thứ tự này gọi là **ưu tiên theo hàng** (row-major). Vì vậy ô `m[i][j]` là ô số `i * số_cột + j` trong dãy.')}
${x.h('Traced example: totals of a mark table', 'Ví dụ chạy tay: cộng một bảng điểm')}
${x.run('82-tong', R`
#include <stdio.h>
#define ROWS 2
#define COLS 3

int main(void) {
    int m[ROWS][COLS] = {{7, 8, 9}, {5, 6, 10}};
    for (int i = 0; i < ROWS; i++) {
        int sum = 0;                         // new total for each row ||| mỗi hàng một tổng mới
        for (int j = 0; j < COLS; j++) {
            printf("%4d", m[i][j]);
            sum += m[i][j];
        }
        printf("  | %d\n", sum);
    }
    for (int j = 0; j < COLS; j++) {
        int sum = 0;
        for (int i = 0; i < ROWS; i++) sum += m[i][j];
        printf("%4d", sum);
    }
    printf("\n");
    return 0;
}
`)}
${x.tb(['i', 'j', '`m[i][j]`', 'sum', ['Note', 'Ghi chú']], [['0', '0', '7', '7', ''], ['0', '1', '8', '15', ''], ['0', '2', '9', '24', ['end of row 0: print 24', 'hết hàng 0: in 24']], ['1', '0', '5', '5', ['sum was set back to 0', 'sum đã được đặt lại về 0']], ['1', '1', '6', '11', ''], ['1', '2', '10', '21', ['end of row 1: print 21', 'hết hàng 1: in 21']]])}
${x.p('For the column totals the loops change places: the column is outside, the row inside. The cell is still written `m[i][j]`.', 'Khi tính tổng theo cột, hai vòng lặp đổi chỗ: cột ở ngoài, hàng ở trong. Còn ô thì vẫn viết `m[i][j]`.')}
${x.h('A matrix as a parameter', 'Ma trận làm tham số')}
${x.run('82-chuyenvi', R`
#include <stdio.h>
#define COLS 3

void transpose(int r, int a[][COLS], int b[][2]) {
    for (int i = 0; i < r; i++)
        for (int j = 0; j < COLS; j++)
            b[j][i] = a[i][j];
}

int main(void) {
    int a[2][COLS] = {{1, 2, 3}, {4, 5, 6}};
    int b[COLS][2];
    transpose(2, a, b);
    for (int i = 0; i < COLS; i++) {
        for (int j = 0; j < 2; j++) printf("%3d", b[i][j]);
        printf("\n");
    }
    return 0;
}
`)}
${x.p('The transpose (chuyển vị) turns rows into columns: what was in row 0, column 2 goes to row 2, column 0. In the parameter `a[][COLS]` the first bracket may be empty, but the number of columns is required. Without it the compiler cannot compute `i * columns + j`.', 'Chuyển vị (transpose) biến hàng thành cột: số ở hàng 0 cột 2 sang hàng 2 cột 0. Trong tham số `a[][COLS]`, ngoặc đầu được để trống, nhưng số cột thì bắt buộc. Thiếu nó, trình biên dịch không tính được `i * số_cột + j`.')}
${x.loi()}
${x.p('**Leaving out the number of columns.**', '**Bỏ trống số cột.**')}
${x.err('82-cot', R`
int first(int a[][]) {
    return a[0][0];
}

int main(void) {
    return 0;
}
`)}
${x.p('**Writing `m[i, j]`.** The comma is an operator that throws `i` away, so this means `m[j]`. Always use two pairs of brackets.', '**Viết `m[i, j]`.** Dấu phẩy là một toán tử, nó bỏ `i` đi, nên cách viết này thành `m[j]`. Luôn dùng hai cặp ngoặc vuông.')}
${x.p('**Mixing up the limits.** `i` must stop at the number of rows, `j` at the number of columns. With a square matrix the mistake is invisible, so always test with a non-square one such as 2 × 3.', '**Lẫn hai giới hạn.** `i` phải dừng ở số hàng, `j` dừng ở số cột. Với ma trận vuông thì lỗi này không lộ ra, nên hãy luôn thử với ma trận không vuông như 2 × 3.')}
${x.p('**Setting `sum = 0` in the wrong place.** Before both loops, the second row continues from the first total: you would get 24 and 45.', '**Đặt `sum = 0` sai chỗ.** Nếu đặt trước cả hai vòng lặp, hàng hai sẽ cộng tiếp từ tổng của hàng một: bạn sẽ nhận 24 và 45.')}
${x.bt(
  { q: ['For a 3 × 4 matrix: how many cells, what is the last valid cell, and which number in the line is `m[2][1]`?', 'Ma trận 3 × 4 có bao nhiêu ô, ô hợp lệ cuối cùng là ô nào, và `m[2][1]` là ô số mấy trong dãy?'], s: ['12 cells; `m[2][3]`; 2 × 4 + 1 = 9 (counting from 0).', '12 ô; `m[2][3]`; 2 × 4 + 1 = 9 (đếm từ 0).'] },
  { q: ['Print the largest number of a matrix with its row and its column.', 'In số lớn nhất của ma trận kèm hàng và cột của nó.'], g: ['Keep two positions, `r` and `c`, both starting at 0.', 'Giữ hai vị trí `r` và `c`, đều bắt đầu từ 0.'], s: x.run('82-bt2', R`
#include <stdio.h>

int main(void) {
    int m[2][3] = {{4, 11, 6}, {9, 2, 15}};
    int r = 0, c = 0;
    for (int i = 0; i < 2; i++)
        for (int j = 0; j < 3; j++)
            if (m[i][j] > m[r][c]) { r = i; c = j; }
    printf("%d at row %d, column %d\n", m[r][c], r, c);
    return 0;
}
`) },
  { q: ['Compute the sum of the main diagonal (đường chéo chính) of a square matrix.', 'Tính tổng đường chéo chính (main diagonal) của ma trận vuông.'], g: ['On the diagonal the row equals the column. One loop is enough.', 'Trên đường chéo, hàng bằng cột. Chỉ cần một vòng lặp.'], s: ['`for (int i = 0; i < n; i++) sum += m[i][i];`', '`for (int i = 0; i < n; i++) sum += m[i][i];`'] },
  { q: ['Multiply a 2 × 2 matrix by another one.', 'Nhân hai ma trận 2 × 2.'], g: ['Cell (i, j) of the result = row i of the first times column j of the second, added up. Three loops.', 'Ô (i, j) của kết quả = hàng i của ma trận đầu nhân với cột j của ma trận sau, rồi cộng lại. Ba vòng lặp.'], s: x.run('82-bt4', R`
#include <stdio.h>

int main(void) {
    int a[2][2] = {{1, 2}, {3, 4}}, b[2][2] = {{5, 6}, {7, 8}};
    int c[2][2] = {{0, 0}, {0, 0}};
    for (int i = 0; i < 2; i++)
        for (int j = 0; j < 2; j++)
            for (int k = 0; k < 2; k++)
                c[i][j] += a[i][k] * b[k][j];
    printf("%d %d\n%d %d\n", c[0][0], c[0][1], c[1][0], c[1][1]);
    return 0;
}
`) },
)}
${x.mayS()}
`}));

export const b83 = bai((x, t) => ({
  mt: x.mt(
    ['write a search function that also answers "not found"', 'viết hàm tìm kiếm có trả lời cả khi "không thấy"'],
    ['trace selection sort on five numbers', 'chạy tay sắp xếp chọn (selection sort) trên năm số'],
    ['sort in decreasing order by changing one sign', 'sắp xếp giảm dần chỉ bằng cách đổi một dấu'],
    ['count comparisons to judge how slow a method is', 'đếm số phép so sánh để biết cách làm chậm cỡ nào'],
  ),
  than: `
${x.h('Searching: give back a position', 'Tìm kiếm: trả về một vị trí')}
${x.run('83-tim', R`
#include <stdio.h>

int find(const int a[], int n, int x) {
    for (int i = 0; i < n; i++) {
        if (a[i] == x) return i;
    }
    return -1;                  // only after all of them ||| chỉ sau khi đã xét hết
}

int main(void) {
    int a[] = {42, 17, 23, 8, 23};
    int p = find(a, 5, 23);
    printf("23 -> %d\n", p);
    printf("99 -> %d\n", find(a, 5, 99));
    return 0;
}
`)}
${x.p('−1 is a good "not found" sign, because no box has that number. The function stops at the first match: the second 23 is never seen. Looking for 23 needs 3 comparisons, looking for 99 needs all 5.', '−1 là dấu hiệu "không thấy" hợp lý, vì không ô nào mang số đó. Hàm dừng ở chỗ khớp đầu tiên: số 23 thứ hai không được xét tới. Tìm 23 cần 3 phép so sánh, tìm 99 cần cả 5.')}
${x.h('Selection sort, step by step', 'Sắp xếp chọn, từng bước')}
${x.p('The idea: find the smallest of all and put it first. Then find the smallest of the rest and put it second. And so on. You would do the same with playing cards on a table.', 'Ý tưởng: tìm số nhỏ nhất trong tất cả, đưa lên đầu. Rồi tìm số nhỏ nhất trong phần còn lại, đưa vào vị trí thứ hai. Cứ thế tiếp tục. Bạn cũng làm như vậy với các lá bài đặt trên bàn.')}
${x.run('83-chon', R`
#include <stdio.h>

void print(const int a[], int n) {
    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\n");
}

void selectionSort(int a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int min = i;                              // position of the smallest so far ||| vị trí số nhỏ nhất tạm thời
        for (int j = i + 1; j < n; j++) {
            if (a[j] < a[min]) min = j;
        }
        int t = a[i];
        a[i] = a[min];
        a[min] = t;
        printf("after turn %d: ", i);
        print(a, n);
    }
}

int main(void) {
    int a[] = {29, 10, 14, 37, 13};
    selectionSort(a, 5);
    return 0;
}
`)}
${x.tb(['i', ['Looks at', 'Xét các số'], ['Smallest', 'Nhỏ nhất'], ['Swap', 'Đổi chỗ'], ['Array afterwards', 'Mảng sau đó']], [
  ['0', '29 10 14 37 13', '10', '29 ↔ 10', '**10** · 29 14 37 13'], ['1', '29 14 37 13', '13', '29 ↔ 13', '**10 13** · 14 37 29'], ['2', '14 37 29', '14', ['with itself', 'với chính nó'], '**10 13 14** · 37 29'], ['3', '37 29', '29', '37 ↔ 29', '**10 13 14 29 37**'],
])}
${x.p('The outer loop stops at `n - 1`: when one number is left, it is already in its place. For decreasing order, change `<` to `>` in the inner `if`.', 'Vòng ngoài dừng ở `n - 1`: khi chỉ còn một số thì nó đã đúng chỗ. Muốn xếp giảm dần, đổi `<` thành `>` trong `if` bên trong.')}
${x.p('**Cost.** 5 numbers need 4 + 3 + 2 + 1 = 10 comparisons. In general n(n − 1)/2. For 1000 numbers that is 499,500. Twice the data, four times the work.', '**Chi phí.** 5 số cần 4 + 3 + 2 + 1 = 10 phép so sánh. Tổng quát là n(n − 1)/2. Với 1000 số là 499.500. Dữ liệu gấp đôi thì công việc gấp bốn.')}
${x.loi()}
${x.p('**`return -1` inside the loop.** The function gives up after the first box. Look at where the `else` leads.', '**`return -1` nằm trong vòng lặp.** Hàm bỏ cuộc ngay sau ô đầu tiên. Hãy nhìn xem `else` dẫn tới đâu.')}
${x.run('83-sai', R`
#include <stdio.h>

int badFind(const int a[], int n, int x) {
    for (int i = 0; i < n; i++) {
        if (a[i] == x) return i;
        else return -1;
    }
    return -1;
}

int main(void) {
    int a[] = {42, 17, 23};
    printf("%d\n", badFind(a, 3, 23));
    return 0;
}
`)}
${x.p('**Using the answer without checking.** `a[find(a, n, x)]` with −1 reads outside the array.', '**Dùng kết quả mà không kiểm tra.** `a[find(a, n, x)]` khi hàm trả −1 là đọc ra ngoài mảng.')}
${x.p('**Swapping values but mixing up positions.** `min` holds a position. Compare `a[j] < a[min]`, never `a[j] < min`.', '**Lẫn giá trị với vị trí.** `min` giữ một vị trí. Phải so `a[j] < a[min]`, không bao giờ viết `a[j] < min`.')}
${x.p('**`j < n - 1` in the inner loop.** The last number is never looked at, so it stays where it is.', '**`j < n - 1` ở vòng trong.** Số cuối cùng không được xét tới nên cứ nằm nguyên chỗ.')}
${x.bt(
  { q: ['Trace selection sort by hand for 5, 3, 8, 1. Write the array after each turn.', 'Chạy tay sắp xếp chọn với 5, 3, 8, 1. Ghi lại mảng sau mỗi lượt.'], s: ['1 3 8 5 → 1 3 8 5 → 1 3 5 8.', '1 3 8 5 → 1 3 8 5 → 1 3 5 8.'] },
  { q: ['Write `int countOf(const int a[], int n, int x)`: how many times x appears.', 'Viết `int countOf(const int a[], int n, int x)`: x xuất hiện bao nhiêu lần.'], g: ['The same loop as `find`, but do not stop.', 'Vẫn vòng lặp của `find`, nhưng không dừng lại.'] },
  { q: ['Write `int findLast(…)` that gives the position of the last match.', 'Viết `int findLast(…)` trả về vị trí khớp cuối cùng.'], g: ['Walk from the end.', 'Đi từ cuối về đầu.'], s: ['`for (int i = n - 1; i >= 0; i--) if (a[i] == x) return i; return -1;`', '`for (int i = n - 1; i >= 0; i--) if (a[i] == x) return i; return -1;`'] },
  { q: ['Bubble sort (sắp xếp nổi bọt): compare neighbours and swap when they are in the wrong order; repeat. Write it for five numbers.', 'Sắp xếp nổi bọt (bubble sort): so hai số cạnh nhau, sai thứ tự thì đổi chỗ; lặp lại. Viết cho năm số.'], g: ['After turn i, the last i + 1 numbers are in place, so the inner loop can stop at `n - 1 - i`.', 'Sau lượt i, i + 1 số cuối đã đúng chỗ, nên vòng trong dừng ở `n - 1 - i`.'], s: x.run('83-bt4', R`
#include <stdio.h>

int main(void) {
    int a[] = {29, 10, 14, 37, 13}, n = 5;
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - 1 - i; j++) {
            if (a[j] > a[j + 1]) {
                int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
            }
        }
    }
    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\n");
    return 0;
}
`) },
)}
${x.mayS()}
`}));

export const b84 = bai((x, t) => ({
  mt: x.mt(
    ['design a struct for a real thing', 'thiết kế một struct cho một thứ có thật'],
    ['use `.` with a variable and `->` with a pointer', 'dùng `.` với biến và `->` với con trỏ'],
    ['pass a struct to a function, to read it or to change it', 'truyền struct vào hàm, để đọc hoặc để sửa'],
    ['walk through an array of structs', 'duyệt một mảng struct'],
  ),
  than: `
${x.h('A form with fields', 'Một tờ khai có nhiều ô')}
${x.p('A `struct` is like a printed form: name, age, mark. The definition is the empty form; it uses no memory. Each variable is a filled copy. The parts are called **fields** or members (trường).', '`struct` giống một tờ khai in sẵn: họ tên, tuổi, điểm. Phần định nghĩa là tờ khai trống, chưa chiếm bộ nhớ. Mỗi biến là một tờ đã điền. Các phần bên trong gọi là **trường** (field, member).')}
${x.p('`typedef` gives the type a short name, so you write `Student s;` instead of `struct Student s;`.', '`typedef` đặt cho kiểu một tên ngắn, để viết `Student s;` thay cho `struct Student s;`.')}
${x.run('84-co-ban', R`
#include <stdio.h>
#include <string.h>

typedef struct {
    char name[30];
    int age;
    double mark;
} Student;

void print(Student s) {
    printf("%-10s %3d %5.1f\n", s.name, s.age, s.mark);
}

void addBonus(Student *s, double bonus) {
    s->mark += bonus;
    if (s->mark > 10) s->mark = 10;
}

int main(void) {
    Student a = {"An", 19, 7.5};
    Student b = a;                 // copies every field ||| chép mọi trường
    strcpy(b.name, "Binh");
    b.age = 20;
    addBonus(&b, 1);
    print(a);
    print(b);
    return 0;
}
`)}
${x.tb([['After', 'Sau câu lệnh'], 'a', 'b'], [['`Student b = a;`', 'An, 19, 7.5', 'An, 19, 7.5'], ['`strcpy(b.name, "Binh");`', 'An, 19, 7.5', '**Binh**, 19, 7.5'], ['`b.age = 20;`', 'An, 19, 7.5', 'Binh, **20**, 7.5'], ['`addBonus(&b, 1);`', 'An, 19, 7.5', 'Binh, 20, **8.5**']])}
${x.p('Unlike arrays, structs can be copied with `=`, even the array inside. After the copy, `a` and `b` are independent.', 'Khác với mảng, struct chép được bằng `=`, kể cả mảng nằm bên trong. Sau khi chép, `a` và `b` không còn liên quan tới nhau.')}
${x.h('Dot or arrow?', 'Dấu chấm hay mũi tên?')}
${x.tb([['You have', 'Bạn đang có'], ['Write', 'Viết'], ['Example', 'Ví dụ']], [
  [['the struct itself', 'chính struct đó'], '`.`', '`a.mark`'], [['a pointer to it', 'con trỏ tới nó'], '`->`', '`s->mark`'], [['a box of an array', 'một ô của mảng'], '`.`', '`list[i].mark`'],
])}
${x.p('`s->mark` is a short way to write `(*s).mark`. In `print` the struct is passed by value (a copy, reading only). In `addBonus` the address is passed, so the original changes.', '`s->mark` là cách viết ngắn của `(*s).mark`. Trong `print`, struct được truyền theo giá trị (một bản sao, chỉ để đọc). Trong `addBonus`, thứ được truyền là địa chỉ, nên bản gốc thay đổi.')}
${x.h('A list of students', 'Một danh sách sinh viên')}
${x.run('84-mang', R`
#include <stdio.h>

typedef struct {
    char name[30];
    double mark;
} Student;

int main(void) {
    Student list[] = {{"An", 7.5}, {"Binh", 4.0}, {"Chi", 9.0}};
    int n = sizeof list / sizeof list[0];
    double sum = 0;
    int best = 0;
    for (int i = 0; i < n; i++) {
        sum += list[i].mark;
        if (list[i].mark > list[best].mark) best = i;
    }
    printf("average %.2f, best: %s\n", sum / n, list[best].name);
    return 0;
}
`)}
${x.p('Read `list[i].mark` from left to right: take the list, go to box i, open the field `mark`.', 'Đọc `list[i].mark` từ trái sang phải: lấy danh sách, tới ô số i, mở trường `mark`.')}
${x.h('Padding: checked on this machine', 'Phần đệm: kiểm tra trên máy này')}
${x.run('84-dem', R`
#include <stdio.h>

struct A { char c; double d; int n; };
struct B { double d; int n; char c; };

int main(void) {
    printf("A: %zu bytes, B: %zu bytes\n", sizeof(struct A), sizeof(struct B));
    return 0;
}
`)}
${x.p('Same three fields (1 + 8 + 4 = 13 bytes of data), different order, different size.', 'Vẫn ba trường đó (1 + 8 + 4 = 13 byte dữ liệu), đổi thứ tự là đổi kích thước.')}
${x.loi()}
${x.p('**Forgetting the `;` after the closing brace** of the definition.', '**Quên `;` sau ngoặc đóng** của phần định nghĩa.')}
${x.err('84-cham', R`
struct Point {
    int x, y;
}

int main(void) {
    struct Point p = {1, 2};
    return p.x;
}
`)}
${x.p('**Assigning a string to a field with `=`.** `name` is an array; use `strcpy`.', '**Gán chuỗi cho trường bằng `=`.** `name` là mảng; phải dùng `strcpy`.')}
${x.err('84-chuoi', R`
struct Student { char name[30]; };

int main(void) {
    struct Student s;
    s.name = "An";
    return 0;
}
`)}
${x.p('**Comparing two structs with `==`.** C does not allow it. Compare field by field.', '**So sánh hai struct bằng `==`.** C không cho phép. Phải so từng trường.')}
${x.err('84-bang', R`
struct Point { int x, y; };

int main(void) {
    struct Point a = {1, 2}, b = {1, 2};
    if (a == b) return 1;
    return 0;
}
`)}
${x.bt(
  { q: ['Design a struct for a book in a shop. Which type for each field?', 'Thiết kế struct cho một cuốn sách trong cửa hàng. Mỗi trường kiểu gì?'], s: ['For example `char title[100]; char author[60]; int year; double price; int inStock;`.', 'Ví dụ `char title[100]; char author[60]; int year; double price; int inStock;`.'] },
  { q: ['Write a struct `Point` and a function `double distance(Point a, Point b)`.', 'Viết struct `Point` và hàm `double distance(Point a, Point b)` tính khoảng cách.'], g: ['√((x1 − x2)² + (y1 − y2)²)', '√((x1 − x2)² + (y1 − y2)²)'], s: x.run('84-bt2', R`
#include <stdio.h>
#include <math.h>

typedef struct { double x, y; } Point;

double distance(Point a, Point b) {
    double dx = a.x - b.x, dy = a.y - b.y;
    return sqrt(dx * dx + dy * dy);
}

int main(void) {
    Point a = {0, 0}, b = {3, 4};
    printf("%.2f\n", distance(a, b));
    return 0;
}
`) },
  { q: ['Write `void readStudent(Student *s)` that fills one student from the keyboard.', 'Viết `void readStudent(Student *s)` nhập một sinh viên từ bàn phím.'], g: ['`scanf("%29s", s->name)` has no `&` (array); `scanf("%lf", &s->mark)` has one.', '`scanf("%29s", s->name)` không có `&` (là mảng); `scanf("%lf", &s->mark)` thì có.'] },
  { q: ['Sort an array of students by mark, highest first.', 'Sắp xếp mảng sinh viên theo điểm, cao nhất đứng trước.'], g: ['Selection sort from lesson 8.3. Compare `.mark`, but swap the whole struct.', 'Sắp xếp chọn ở bài 8.3. So sánh `.mark`, nhưng đổi chỗ cả struct.'], s: x.run('84-bt4', R`
#include <stdio.h>

typedef struct { char name[30]; double mark; } Student;

int main(void) {
    Student a[] = {{"An", 7.5}, {"Binh", 4.0}, {"Chi", 9.0}};
    int n = 3;
    for (int i = 0; i < n - 1; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++)
            if (a[j].mark > a[best].mark) best = j;
        Student t = a[i];
        a[i] = a[best];
        a[best] = t;
    }
    for (int i = 0; i < n; i++) printf("%-6s %.1f\n", a[i].name, a[i].mark);
    return 0;
}
`) },
)}
${x.mayS()}
`}));

export const ws3 = bai((x, t) => ({
  mt: x.mt(
    ['combine struct, array, functions and loops in one program', 'kết hợp struct, mảng, hàm và vòng lặp trong một chương trình'],
    ['read names that contain spaces', 'đọc được họ tên có dấu cách'],
    ['print a clean table and two summary lines', 'in một bảng gọn gàng và hai dòng tổng kết'],
  ),
  than: `
${x.h('Requirement in detail', 'Yêu cầu chi tiết')}
${x.tb([['Function', 'Hàm'], ['Needs', 'Nhận'], ['Does or returns', 'Làm gì hoặc trả về gì']], [
  ['`nhap`', ['the array, n', 'mảng, n'], ['fills n students from the keyboard', 'nhập n sinh viên từ bàn phím']],
  ['`inBang`', ['the array, n', 'mảng, n'], ['prints a heading and n rows', 'in dòng tiêu đề và n hàng']],
  ['`timCaoNhat`', ['the array, n', 'mảng, n'], ['returns the **position** of the best student', 'trả về **vị trí** của sinh viên điểm cao nhất']],
  ['`demDat`', ['the array, n', 'mảng, n'], ['returns how many have a mark ≥ 5', 'trả về số người có điểm ≥ 5']],
])}
${x.h('Plan', 'Kế hoạch từng bước')}
${x.ol(
  ['Write the struct and an array with three students typed directly in the code. No input yet.', 'Viết struct và một mảng có sẵn ba sinh viên ghi thẳng trong mã. Chưa nhập từ bàn phím.'],
  ['Write `inBang` and make the columns straight. The heading uses the same widths as the rows: `%-20s %5s %6s` and `%-20s %5d %6.1f`.', 'Viết `inBang` và chỉnh cho các cột thẳng. Dòng tiêu đề dùng cùng độ rộng với các hàng: `%-20s %5s %6s` và `%-20s %5d %6.1f`.'],
  ['Write `timCaoNhat` and `demDat`. You already know the right answers for your three students.', 'Viết `timCaoNhat` và `demDat`. Bạn biết sẵn đáp án đúng cho ba sinh viên của mình.'],
  ['Only now write `nhap` and replace the fixed data.', 'Tới lúc này mới viết `nhap` và thay dữ liệu cố định.'],
)}
${x.p('Writing the input last saves a lot of time: you do not have to type three students again for every small test.', 'Viết phần nhập sau cùng tiết kiệm rất nhiều thời gian: mỗi lần thử nhỏ, bạn không phải gõ lại ba sinh viên.')}
${x.h('Reading a name with spaces', 'Đọc họ tên có dấu cách')}
${x.p('`scanf("%s")` stops at the first space. The format `" %29[^\\n]"` reads up to 29 characters until the end of the line. Its parts: a space (skip the old Enter), 29 (one less than the size of the array), `[^\\n]` (everything except a line end).', '`scanf("%s")` dừng ở dấu cách đầu tiên. Định dạng `" %29[^\\n]"` đọc tối đa 29 ký tự cho tới hết dòng. Gồm các phần: một dấu cách (bỏ qua Enter cũ), 29 (ít hơn kích thước mảng một đơn vị), `[^\\n]` (mọi thứ trừ dấu xuống dòng).')}
${x.h('Expected run', 'Lần chạy mẫu')}
<details><summary>${t('Full solution and its real output', 'Lời giải đầy đủ và kết quả chạy thật')}</summary>
${x.run('ws3', R`
#include <stdio.h>
#define MAX 100

typedef struct {
    char ten[30];
    int tuoi;
    double diem;
} SinhVien;

void nhap(SinhVien ds[], int n) {
    for (int i = 0; i < n; i++) {
        printf("Name %d: ", i + 1);
        scanf(" %29[^\n]", ds[i].ten);
        printf("Age and mark: ");
        scanf("%d %lf", &ds[i].tuoi, &ds[i].diem);
    }
}

void inBang(const SinhVien ds[], int n) {
    printf("%-20s %5s %6s\n", "Name", "Age", "Mark");
    for (int i = 0; i < n; i++) {
        printf("%-20s %5d %6.1f\n", ds[i].ten, ds[i].tuoi, ds[i].diem);
    }
}

int timCaoNhat(const SinhVien ds[], int n) {
    int best = 0;
    for (int i = 1; i < n; i++) {
        if (ds[i].diem > ds[best].diem) best = i;
    }
    return best;
}

int demDat(const SinhVien ds[], int n) {
    int count = 0;
    for (int i = 0; i < n; i++) {
        if (ds[i].diem >= 5) count++;
    }
    return count;
}

int main(void) {
    SinhVien ds[MAX];
    int n;
    do {
        printf("How many students? ");
        scanf("%d", &n);
    } while (n < 1 || n > MAX);
    nhap(ds, n);
    inBang(ds, n);
    printf("Best: %s\n", ds[timCaoNhat(ds, n)].ten);
    printf("Passed: %d of %d\n", demDat(ds, n), n);
    return 0;
}
`, { nhap: ['3', 'Nguyen Van An', '19 7.5', 'Tran Binh', '20 4', 'Le Thi Chi', '19 9'] })}
</details>
${x.p('Trace of `demDat` for the marks 7.5, 4, 9: count goes 0 → 1 → 1 → 2.', 'Chạy tay `demDat` với các điểm 7.5, 4, 9: count đi từ 0 → 1 → 1 → 2.')}
${x.loi()}
${x.ul(
  ['**The second name is empty.** You left out the space before `%29[^\\n]`, so it met the Enter that was left after the mark.', '**Tên thứ hai bị trống.** Bạn quên dấu cách trước `%29[^\\n]`, nên nó gặp ngay dấu Enter còn lại sau khi gõ điểm.'],
  ['**The table prints strange rows.** The loop runs to `MAX` instead of `n`. The boxes after n were never filled.', '**Bảng in ra các hàng lạ.** Vòng lặp chạy tới `MAX` thay vì `n`. Các ô từ n trở đi chưa hề được điền.'],
  ['**`&ds[i].ten` in `scanf`.** The compiler warns that the type is `char (*)[30]`. An array name is already an address: no `&`.', '**Viết `&ds[i].ten` trong `scanf`.** Trình biên dịch cảnh báo kiểu là `char (*)[30]`. Tên mảng đã là địa chỉ rồi: không cần `&`.'],
  ['**Vietnamese letters push the columns.** An accented letter takes 2 or 3 bytes, and `%-20s` counts bytes. Use names without accents in this exercise.', '**Chữ có dấu làm lệch cột.** Một chữ tiếng Việt có dấu chiếm 2 hoặc 3 byte, mà `%-20s` đếm theo byte. Trong bài này hãy dùng tên không dấu.'],
)}
${x.h('Tests to run before you hand in', 'Bảng kiểm thử trước khi nộp')}
${x.tb([['Case', 'Trường hợp'], ['Expected', 'Mong đợi']], [
  [['only one student', 'chỉ một sinh viên'], ['he is the best; the table has one row', 'người đó là cao nhất; bảng có một hàng']], [['two students with the same best mark', 'hai người cùng điểm cao nhất'], ['the first one is printed', 'in ra người đứng trước']], [['everyone below 5', 'mọi người đều dưới 5'], 'Passed: 0'], [['a mark of exactly 5', 'điểm đúng bằng 5'], ['counts as passed', 'được tính là đạt']], [['number of students 0 or 101', 'số sinh viên là 0 hoặc 101'], ['asks again', 'hỏi lại']],
])}
${x.bt(
  { q: ['Print the average mark of the list under the table.', 'In điểm trung bình của cả danh sách dưới bảng.'], g: ['One accumulator, one division after the loop.', 'Một biến tích luỹ, một phép chia sau vòng lặp.'] },
  { q: ['Sort the list by mark before printing.', 'Sắp xếp danh sách theo điểm trước khi in.'], g: ['See the solution of the last exercise in lesson 8.4.', 'Xem lời giải bài tập cuối ở bài 8.4.'] },
  { q: ['Ask for a name and print that student\'s row, or "Not found".', 'Hỏi một cái tên rồi in hàng của sinh viên đó, hoặc "Not found".'], g: ['`strcmp(ds[i].ten, name) == 0`, from `string.h` (lesson 9.2).', '`strcmp(ds[i].ten, name) == 0`, trong `string.h` (bài 9.2).'] },
)}
${x.mayS()}
`}));
