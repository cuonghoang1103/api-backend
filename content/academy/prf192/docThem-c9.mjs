/** PRF192 · phần đọc viết tay cho bài 9.1, 9.2 và Workshop 4 (27/12/2026). */
import { bai, R } from './_c.mjs';

export const b91 = bai((x, t) => ({
  mt: x.mt(
    ['draw what a string looks like in memory, box by box', 'vẽ được một chuỗi nằm trong bộ nhớ ra sao, từng ô một'],
    ['choose an array size that leaves room for `\\0`', 'chọn kích thước mảng có chừa chỗ cho `\\0`'],
    ['read a word with `scanf` and a full line with `fgets`', 'đọc một từ bằng `scanf` và cả dòng bằng `fgets`'],
    ['walk through a string without knowing its length', 'duyệt một chuỗi mà không cần biết trước độ dài'],
  ),
  than: `
${x.h('Boxes and an end mark', 'Các ô và một dấu kết thúc')}
${x.p('`char s[8] = "Anh";` makes 8 boxes. Three hold the letters, the fourth holds `\'\\0\'`, a character whose code is 0. It means "the text ends here". Every string function walks from the first box until it meets this mark.', '`char s[8] = "Anh";` tạo 8 ô. Ba ô chứa chữ cái, ô thứ tư chứa `\'\\0\'`, ký tự có mã 0. Nó nghĩa là "chữ kết thúc ở đây". Mọi hàm xử lý chuỗi đều đi từ ô đầu tới khi gặp dấu này.')}
${x.tb([['Index', 'Chỉ số'], '0', '1', '2', '3', '4 … 7'], [[['Character', 'Ký tự'], 'A', 'n', 'h', '`\\0`', '`\\0`'], [['Code', 'Mã'], '65', '110', '104', '0', '0']])}
${x.run('91-o', R`
#include <stdio.h>

int main(void) {
    char s[8] = "Anh";
    printf("size of the array: %zu\n", sizeof s);
    for (int i = 0; s[i] != '\0'; i++) {
        printf("s[%d] = %c (%d)\n", i, s[i], s[i]);
    }
    s[1] = '\0';
    printf("now: %s\n", s);
    return 0;
}
`)}
${x.p('The last lines are the key to understanding. We put an end mark in box 1. The letter h is still in box 2, but `printf` stops earlier. A string is as long as the distance to its first `\\0`.', 'Mấy dòng cuối là chìa khoá để hiểu. Ta đặt dấu kết thúc vào ô 1. Chữ h vẫn nằm ở ô 2, nhưng `printf` dừng trước đó. Chuỗi dài bao nhiêu là do khoảng cách tới dấu `\\0` đầu tiên.')}
${x.p('**How big should the array be?** Longest text + 1. For names of up to 29 letters: `char name[30];`.', '**Mảng nên lớn cỡ nào?** Độ dài lớn nhất của chữ + 1. Tên dài tối đa 29 chữ: `char name[30];`.')}
${x.h('Reading a word, reading a line', 'Đọc một từ, đọc cả dòng')}
${x.run('91-doc', R`
#include <stdio.h>
#include <string.h>

int main(void) {
    char word[20], line[40];
    printf("Word: ");
    scanf("%19s", word);
    int c;
    while ((c = getchar()) != '\n' && c != EOF) { }   // throw away the rest of the line ||| bỏ phần còn lại của dòng
    printf("Line: ");
    if (fgets(line, sizeof line, stdin) == NULL) return 0;
    line[strcspn(line, "\n")] = '\0';                 // remove the Enter ||| bỏ dấu Enter
    printf("[%s] [%s]\n", word, line);
    return 0;
}
`, { nhap: ['Nguyen Van An', 'Nguyen Van An'] })}
${x.tb([['', ''], '`scanf("%19s", s)`', '`fgets(s, size, stdin)`'], [
  [['Stops at', 'Dừng ở'], ['the first space or Enter', 'dấu cách hoặc Enter đầu tiên'], ['the Enter, or when the array is full', 'dấu Enter, hoặc khi mảng đầy']],
  [['Keeps the Enter?', 'Có giữ Enter?'], ['no, it stays in the buffer', 'không, để lại trong bộ đệm'], ['yes, it is stored in the string', 'có, cất luôn vào chuỗi']],
  [['Safe size', 'Giới hạn an toàn'], ['you write 19 yourself (size − 1)', 'bạn tự ghi 19 (kích thước − 1)'], ['you pass the size', 'bạn truyền kích thước vào']],
])}
${x.p('`strcspn(line, "\\n")` gives the position of the Enter. Putting `\\0` there cuts it off.', '`strcspn(line, "\\n")` cho vị trí của dấu Enter. Đặt `\\0` vào đó là cắt bỏ nó.')}
${x.h('Traced example: counting a letter', 'Ví dụ chạy tay: đếm một chữ cái')}
${x.run('91-dem', R`
#include <stdio.h>

int countChar(const char s[], char c) {
    int count = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        if (s[i] == c) count++;
    }
    return count;
}

int main(void) {
    printf("%d\n", countChar("banana", 'a'));
    return 0;
}
`)}
${x.tb(['i', '`s[i]`', 'count'], [['0', 'b', '0'], ['1', 'a', '1'], ['2', 'n', '1'], ['3', 'a', '2'], ['4', 'n', '2'], ['5', 'a', '3'], ['6', '`\\0`', ['3: stop', '3: dừng']]])}
${x.p('No length is passed. For a string, the end mark does that job.', 'Không cần truyền độ dài. Với chuỗi, dấu kết thúc làm việc đó.')}
${x.loi()}
${x.p('**The array is too small.** `"Hello"` has 5 letters and needs 6 boxes. Reading or copying more than fits is undefined behaviour.', '**Mảng quá nhỏ.** `"Hello"` có 5 chữ và cần 6 ô. Đọc hoặc chép nhiều hơn sức chứa là hành vi không xác định.')}
${x.san('91-tran', R`
#include <stdio.h>

int main(void) {
    char name[5];
    scanf("%s", name);
    printf("%s\n", name);
    return 0;
}
`, { nhap: ['Nguyen'] })}
${x.p('With `%4s` the same input would be cut to "Nguy", and nothing would break.', 'Viết `%4s` thì cùng dữ liệu đó sẽ bị cắt còn "Nguy", và không có gì hỏng.')}
${x.p('**No end mark.** You fill the letters one by one and forget `\\0`. `%s` continues into the memory after the array.', '**Không có dấu kết thúc.** Bạn điền từng chữ một rồi quên `\\0`. `%s` cứ đi tiếp vào vùng nhớ phía sau mảng.')}
${x.san('91-khong', R`
#include <stdio.h>

int main(void) {
    char s[3];
    s[0] = 'a';
    s[1] = 'b';
    s[2] = 'c';
    printf("%s\n", s);
    return 0;
}
`)}
${x.p('**Assigning with `=` after the declaration.** `char s[10]; s = "An";` does not compile: `array type \'char[10]\' is not assignable`. Use `strcpy` (lesson 9.2).', '**Gán bằng `=` sau khi đã khai báo.** `char s[10]; s = "An";` không biên dịch được: `array type \'char[10]\' is not assignable`. Hãy dùng `strcpy` (bài 9.2).')}
${x.bt(
  { q: ['How many boxes do these need: `"C"`, `""`, `"FPT University"`?', 'Các chuỗi sau cần bao nhiêu ô: `"C"`, `""`, `"FPT University"`?'], s: ['2, 1, 15.', '2, 1, 15.'] },
  { q: ['Write your own `int myLen(const char s[])` without `string.h`.', 'Tự viết `int myLen(const char s[])` không dùng `string.h`.'], g: ['Count until `\\0`.', 'Đếm tới khi gặp `\\0`.'], s: x.run('91-bt2', R`
#include <stdio.h>

int myLen(const char s[]) {
    int n = 0;
    while (s[n] != '\0') n++;
    return n;
}

int main(void) {
    printf("%d %d\n", myLen("PRF192"), myLen(""));
    return 0;
}
`) },
  { q: ['Read a line and print it backwards.', 'Nhập một dòng, in ngược lại.'], g: ['Find the length first, then go from length − 1 down to 0.', 'Tìm độ dài trước, rồi đi từ độ dài − 1 về 0.'], s: x.run('91-bt3', R`
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[50];
    if (fgets(s, sizeof s, stdin) == NULL) return 0;
    int n = (int)strcspn(s, "\n");
    for (int i = n - 1; i >= 0; i--) putchar(s[i]);
    putchar('\n');
    return 0;
}
`, { nhap: ['Hoc C'] }) },
  { q: ['Remove every space from a string, in the same array.', 'Xoá mọi dấu cách khỏi chuỗi, ngay trong mảng đó.'], g: ['Two indexes: one reads, the other writes. Do not forget the new `\\0`.', 'Hai chỉ số: một để đọc, một để ghi. Đừng quên dấu `\\0` mới.'], s: x.run('91-bt4', R`
#include <stdio.h>

int main(void) {
    char s[] = "a b  c d";
    int w = 0;
    for (int r = 0; s[r] != '\0'; r++) {
        if (s[r] != ' ') s[w++] = s[r];
    }
    s[w] = '\0';
    printf("[%s]\n", s);
    return 0;
}
`) },
)}
${x.mayS()}
`}));

export const b92 = bai((x, t) => ({
  mt: x.mt(
    ['use `strlen`, `strcpy`, `strcat`, `strcmp` correctly', 'dùng đúng `strlen`, `strcpy`, `strcat`, `strcmp`'],
    ['explain the three possible answers of `strcmp`', 'giải thích ba loại kết quả của `strcmp`'],
    ['search inside a string with `strchr` and `strstr`', 'tìm trong chuỗi bằng `strchr` và `strstr`'],
    ['copy text without overflowing the destination', 'chép chuỗi mà không làm tràn mảng đích'],
  ),
  than: `
${x.h('The four functions at work', 'Bốn hàm quen thuộc khi chạy')}
${x.run('92-bon', R`
#include <stdio.h>
#include <string.h>

int main(void) {
    char full[30];
    char last[] = "Nguyen", first[] = "An";
    strcpy(full, last);
    strcat(full, " ");
    strcat(full, first);
    printf("%s has %zu characters\n", full, strlen(full));
    printf("%d\n", strcmp(first, "An") == 0);
    return 0;
}
`)}
${x.tb([['After', 'Sau câu lệnh'], 'full', '`strlen(full)`', ['Boxes used', 'Số ô đã dùng']], [['`strcpy(full, last)`', '"Nguyen"', '6', '7'], ['`strcat(full, " ")`', '"Nguyen "', '7', '8'], ['`strcat(full, first)`', '"Nguyen An"', '9', '10']])}
${x.p('`strlen` returns a `size_t` (an unsigned number), so print it with `%zu`. The destination, the first argument, must be big enough: length of both texts + 1.', '`strlen` trả về kiểu `size_t` (số không âm), nên in bằng `%zu`. Mảng đích, tức đối số đầu tiên, phải đủ lớn: tổng độ dài hai chuỗi + 1.')}
${x.h('What strcmp answers', 'strcmp trả lời điều gì')}
${x.p('It compares letter by letter until it finds a difference. The answer is 0 when the texts are equal, **negative** when the first one comes earlier in the order of codes, **positive** when it comes later. Only the sign is guaranteed, not the size.', 'Nó so từng chữ cho tới khi thấy chỗ khác nhau. Kết quả là 0 khi hai chuỗi bằng nhau, **âm** khi chuỗi đầu đứng trước theo thứ tự mã, **dương** khi đứng sau. Chỉ dấu là chắc chắn, còn độ lớn thì không.')}
${x.run('92-cmp', R`
#include <stdio.h>
#include <string.h>

void show(const char *a, const char *b) {
    int r = strcmp(a, b);
    printf("%s / %s: %s\n", a, b, r == 0 ? "equal" : r < 0 ? "first comes before" : "first comes after");
}

int main(void) {
    show("An", "An");
    show("An", "Anh");
    show("Chi", "Binh");
    show("an", "Binh");
    return 0;
}
`)}
${x.p('The last line surprises many people: "an" comes **after** "Binh", because small letters have larger codes (a = 97) than capital letters (B = 66).', 'Dòng cuối làm nhiều người bất ngờ: "an" đứng **sau** "Binh", vì chữ thường có mã lớn hơn (a = 97) chữ hoa (B = 66).')}
${x.h('Finding something inside', 'Tìm trong chuỗi')}
${x.run('92-tim', R`
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *mail = "an@fpt.edu.vn";
    const char *at = strchr(mail, '@');
    if (at != NULL) {
        printf("position %d, domain %s\n", (int)(at - mail), at + 1);
    }
    printf("%s\n", strstr(mail, "fpt") != NULL ? "contains fpt" : "no fpt");
    return 0;
}
`)}
${x.p('`strchr` looks for one character, `strstr` for a text. Both give a pointer to the place found, or `NULL`. Subtracting the start gives the position.', '`strchr` tìm một ký tự, `strstr` tìm một đoạn chữ. Cả hai trả về con trỏ tới chỗ tìm thấy, hoặc `NULL`. Lấy nó trừ địa chỉ đầu chuỗi thì ra vị trí.')}
${x.h('Copying with a limit', 'Chép có giới hạn')}
${x.run('92-an-toan', R`
#include <stdio.h>
#include <string.h>

int main(void) {
    char small[6];
    strncpy(small, "Programming", sizeof small - 1);
    small[sizeof small - 1] = '\0';
    printf("[%s]\n", small);

    int need = snprintf(small, sizeof small, "%s-%d", "PRF", 192);
    printf("[%s] needed %d characters\n", small, need);
    return 0;
}
`)}
${x.p('`strncpy` may leave out the `\\0`, so you add it yourself. `snprintf` writes like `printf` but into an array, never goes past the size, always adds `\\0`, and returns the length it would have needed. If that is ≥ the size, the text was cut.', '`strncpy` có thể không ghi `\\0`, nên bạn phải tự thêm. `snprintf` viết giống `printf` nhưng ghi vào một mảng, không bao giờ vượt kích thước, luôn thêm `\\0`, và trả về độ dài đáng lẽ cần có. Nếu số đó ≥ kích thước thì chữ đã bị cắt.')}
${x.loi()}
${x.p('**Comparing with `==`.** That compares two addresses. The compiler warns.', '**So sánh bằng `==`.** Đó là so hai địa chỉ. Trình biên dịch có cảnh báo.')}
${x.err('92-bang', R`
#include <stdio.h>

int main(void) {
    char pass[] = "abc";
    if (pass == "abc") printf("open\n");
    else printf("closed\n");
    return 0;
}
`, { chay: true })}
${x.p('**`if (strcmp(a, b))` read as "if equal".** It is the opposite: equal gives 0, and 0 is false. Always write `== 0`.', '**Đọc `if (strcmp(a, b))` thành "nếu bằng nhau".** Nó ngược lại: bằng nhau cho 0, mà 0 là sai. Luôn viết rõ `== 0`.')}
${x.p('**Destination too small.** Here the compiler can already see it; with text typed by a user it cannot.', '**Mảng đích quá nhỏ.** Ở đây trình biên dịch nhìn thấy ngay; với chữ do người dùng gõ thì nó không thể thấy.')}
${x.err('92-nho', R`
#include <stdio.h>
#include <string.h>

int main(void) {
    char city[4];
    strcpy(city, "Hanoi");
    printf("%s\n", city);
    return 0;
}
`)}
${x.p('**Calling `strcat` on an array that was never set.** `strcat` first looks for the `\\0` of the destination. Start with `char s[50] = "";`.', '**Gọi `strcat` trên mảng chưa có gì.** `strcat` trước hết đi tìm `\\0` của mảng đích. Hãy bắt đầu bằng `char s[50] = "";`.')}
${x.p('**`strlen` in Vietnamese text** counts bytes, not letters. "Hà" is 3 bytes long in UTF-8.', '**`strlen` với chữ tiếng Việt** đếm byte, không đếm chữ cái. "Hà" dài 3 byte trong UTF-8.')}
${x.bt(
  { q: ['What is the sign of `strcmp("cat", "car")`, `strcmp("Cat", "cat")`, `strcmp("", "a")`?', 'Dấu của `strcmp("cat", "car")`, `strcmp("Cat", "cat")`, `strcmp("", "a")` là gì?'], s: ['Positive, negative, negative.', 'Dương, âm, âm.'] },
  { q: ['Ask for a password until the user types `c123`. Allow three tries.', 'Hỏi mật khẩu tới khi người dùng gõ `c123`. Cho tối đa ba lần.'], s: x.run('92-bt2', R`
#include <stdio.h>
#include <string.h>

int main(void) {
    char pass[20];
    for (int i = 1; i <= 3; i++) {
        printf("Password: ");
        scanf("%19s", pass);
        if (strcmp(pass, "c123") == 0) {
            printf("Welcome\n");
            return 0;
        }
    }
    printf("Locked\n");
    return 0;
}
`, { nhap: ['abc', 'c123'] }) },
  { q: ['Read three names and print the one that comes first in alphabetical order.', 'Nhập ba tên, in tên đứng đầu theo thứ tự chữ cái.'], g: ['Like finding the minimum, with `strcmp(name, min) < 0` and `strcpy`.', 'Giống tìm số nhỏ nhất, dùng `strcmp(name, min) < 0` và `strcpy`.'], s: x.run('92-bt3', R`
#include <stdio.h>
#include <string.h>

int main(void) {
    char name[20], min[20];
    printf("3 names: ");
    scanf("%19s", min);
    for (int i = 1; i < 3; i++) {
        scanf("%19s", name);
        if (strcmp(name, min) < 0) strcpy(min, name);
    }
    printf("First: %s\n", min);
    return 0;
}
`, { nhap: ['Minh Binh Dung'] }) },
  { q: ['Build a student e-mail from a name and a number: `an` and `176322` give `an176322@fpt.edu.vn`.', 'Ghép email sinh viên từ tên và mã số: `an` và `176322` cho `an176322@fpt.edu.vn`.'], g: ['One `snprintf` with `"%s%d@fpt.edu.vn"`.', 'Một lệnh `snprintf` với `"%s%d@fpt.edu.vn"`.'] },
)}
${x.mayS()}
`}));

export const ws4 = bai((x, t) => ({
  mt: x.mt(
    ['read a full name with spaces and clean it', 'đọc họ tên đầy đủ có dấu cách và làm sạch nó'],
    ['count characters and words correctly, even with extra spaces', 'đếm đúng số ký tự và số từ, kể cả khi thừa dấu cách'],
    ['check a palindrome with two indexes', 'kiểm tra chuỗi đối xứng bằng hai chỉ số'],
  ),
  than: `
${x.h('Requirement in detail', 'Yêu cầu chi tiết')}
${x.tb([['Function', 'Hàm'], ['Returns', 'Trả về'], ['Example', 'Ví dụ']], [
  ['`demTu`', ['the number of words', 'số từ'], '"Nguyen  Van An" → 3'],
  ['`inHoa`', ['nothing; changes the string', 'không trả gì; đổi chính chuỗi đó'], '"An" → "AN"'],
  ['`doiXung`', ['1 or 0', '1 hoặc 0'], '"madam" → 1, "hello" → 0'],
])}
${x.p('A **palindrome** (chuỗi đối xứng) reads the same from both ends. In this workshop spaces and capital letters are ignored, so "Never odd or even" counts as one.', '**Chuỗi đối xứng** (palindrome) đọc từ hai đầu đều như nhau. Trong workshop này ta bỏ qua dấu cách và không phân biệt hoa thường, nên "Never odd or even" cũng được tính.')}
${x.h('Plan', 'Kế hoạch từng bước')}
${x.ol(
  ['Read the line with `fgets` and cut off the Enter. Print it between `[ ]` to see hidden spaces.', 'Đọc dòng bằng `fgets` rồi cắt dấu Enter. In giữa hai dấu `[ ]` để thấy các dấu cách ẩn.'],
  ['Number of characters: `strlen`, after the Enter has been removed.', 'Số ký tự: `strlen`, sau khi đã bỏ Enter.'],
  ['Number of words: a word **starts** at a non-space whose left neighbour is a space (or the beginning). Count these starts.', 'Số từ: một từ **bắt đầu** ở ký tự không phải dấu cách mà bên trái nó là dấu cách (hoặc là đầu chuỗi). Hãy đếm các chỗ bắt đầu này.'],
  ['Palindrome: one index at the left, one at the right. Skip spaces, compare, move both towards the middle.', 'Đối xứng: một chỉ số ở bên trái, một ở bên phải. Bỏ qua dấu cách, so sánh, rồi cùng đi vào giữa.'],
  ['Capital letters last, because this step changes the string.', 'Đổi chữ hoa làm sau cùng, vì bước này làm thay đổi chuỗi.'],
)}
${x.h('Counting words, traced', 'Đếm từ, chạy tay')}
${x.p('For `"Le  An"` (two spaces):', 'Với `"Le  An"` (hai dấu cách):')}
${x.tb(['i', '`s[i]`', ['left neighbour', 'ký tự bên trái'], ['start of a word?', 'bắt đầu từ?'], 'count'], [['0', 'L', ['beginning', 'đầu chuỗi'], ['yes', 'có'], '1'], ['1', 'e', 'L', ['no', 'không'], '1'], ['2', '␣', 'e', ['no', 'không'], '1'], ['3', '␣', '␣', ['no', 'không'], '1'], ['4', 'A', '␣', ['yes', 'có'], '2'], ['5', 'n', 'A', ['no', 'không'], '2']])}
${x.p('Counting spaces and adding 1 would give 3 here. That is the most common mistake in this workshop.', 'Nếu đếm dấu cách rồi cộng 1 thì ở đây ra 3. Đó là lỗi hay gặp nhất trong workshop này.')}
${x.h('Checking a palindrome, traced', 'Kiểm tra đối xứng, chạy tay')}
${x.p('For `"Ab ba"` (five characters, indexes 0 to 4). `l` walks from the left, `r` from the right:', 'Với `"Ab ba"` (năm ký tự, chỉ số 0 đến 4). `l` đi từ bên trái, `r` đi từ bên phải:')}
${x.tb(['l', 'r', '`s[l]`', '`s[r]`', ['What happens', 'Chuyện gì xảy ra']], [['0', '4', 'A', 'a', ['same letter once both are small: move both', 'giống nhau khi đổi về chữ thường: cùng dời vào']], ['1', '3', 'b', 'b', ['same: move both', 'giống nhau: cùng dời vào']], ['2', '2', '␣', '␣', ['`l < r` is false: stop, the answer is 1', '`l < r` sai: dừng, kết quả là 1']]])}
${x.p('If one pair differs, return 0 at once: there is no need to look further. Return 1 only after the loop, when every pair has been checked. An empty text has no pair at all, so the answer is 1.', 'Chỉ cần một cặp khác nhau là trả về 0 ngay, không phải xem tiếp. Chỉ trả về 1 sau vòng lặp, khi mọi cặp đã được kiểm tra. Chuỗi rỗng không có cặp nào, nên kết quả là 1.')}
${x.h('Expected run', 'Lần chạy mẫu')}
<details><summary>${t('Full solution and its real output', 'Lời giải đầy đủ và kết quả chạy thật')}</summary>
${x.run('ws4', R`
#include <stdio.h>
#include <string.h>
#include <ctype.h>

int demTu(const char s[]) {
    int count = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        if (s[i] != ' ' && (i == 0 || s[i - 1] == ' ')) count++;
    }
    return count;
}

int doiXung(const char s[]) {
    int l = 0, r = (int)strlen(s) - 1;
    while (l < r) {
        if (s[l] == ' ') l++;
        else if (s[r] == ' ') r--;
        else {
            if (tolower((unsigned char)s[l]) != tolower((unsigned char)s[r])) return 0;
            l++;
            r--;
        }
    }
    return 1;
}

void inHoa(char s[]) {
    for (int i = 0; s[i] != '\0'; i++) {
        s[i] = (char)toupper((unsigned char)s[i]);
    }
}

int main(void) {
    char s[100];
    printf("Text: ");
    if (fgets(s, sizeof s, stdin) == NULL) return 0;
    s[strcspn(s, "\n")] = '\0';
    printf("Characters: %zu\n", strlen(s));
    printf("Words: %d\n", demTu(s));
    printf("Palindrome: %s\n", doiXung(s) ? "yes" : "no");
    inHoa(s);
    printf("Upper: %s\n", s);
    return 0;
}
`, { nhap: ['Never odd  or even'] })}
</details>
${x.loi()}
${x.ul(
  ['**One character too many.** You counted before cutting off the Enter that `fgets` keeps.', '**Dư một ký tự.** Bạn đếm trước khi cắt dấu Enter mà `fgets` giữ lại.'],
  ['**"madam" is not a palindrome.** Same cause: the Enter is compared with the m.', '**"madam" bị báo không đối xứng.** Cùng nguyên nhân: dấu Enter bị đem so với chữ m.'],
  ['**`toupper(s[i]);` alone does nothing.** The answer must be stored: `s[i] = toupper(…)`.', '**Viết mỗi `toupper(s[i]);` thì không có gì đổi.** Phải cất kết quả lại: `s[i] = toupper(…)`.'],
  ['**`toupper` leaves accented letters alone.** "à" is more than one byte. Test with text without accents.', '**`toupper` không đổi chữ có dấu.** "à" chiếm nhiều hơn một byte. Hãy thử với chữ không dấu.'],
)}
${x.h('Tests to run before you hand in', 'Bảng kiểm thử trước khi nộp')}
${x.tb([['Type', 'Gõ'], ['Characters', 'Số ký tự'], ['Words', 'Số từ'], ['Palindrome', 'Đối xứng']], [['`madam`', '5', '1', ['yes', 'có']], ['`Nguyen Van An`', '13', '3', ['no', 'không']], [['three spaces in front of `An`', 'ba dấu cách trước `An`'], '5', '1', ['no', 'không']], [['only Enter', 'chỉ bấm Enter'], '0', '0', ['yes (empty)', 'có (rỗng)']]])}
${x.bt(
  { q: ['Print the first name only (the last word: "Nguyen Van An" → "An").', 'Chỉ in tên (từ cuối cùng: "Nguyen Van An" → "An").'], g: ['`strrchr(s, \' \')` finds the last space. What if there is none?', '`strrchr(s, \' \')` tìm dấu cách cuối cùng. Nếu không có dấu cách nào thì sao?'] },
  { q: ['Capitalise the first letter of every word and make the others small.', 'Viết hoa chữ đầu mỗi từ, các chữ khác viết thường.'], g: ['Use the "start of a word" test from `demTu`.', 'Dùng lại phép kiểm tra "bắt đầu từ" trong `demTu`.'] },
  { q: ['Reduce every group of spaces to one space.', 'Rút mỗi nhóm dấu cách còn một dấu.'], g: ['Two indexes, as in the last exercise of lesson 9.1.', 'Hai chỉ số, như bài tập cuối của bài 9.1.'] },
)}
${x.mayS()}
`}));
