/** PRF192 · phần đọc viết tay cho bài 10.1, 10.2 và Workshop 5 (27/12/2026). */
import { bai, R } from './_c.mjs';

export const b101 = bai((x, t) => ({
  mt: x.mt(
    ['say why a program needs files', 'nói được vì sao chương trình cần tệp'],
    ['show the difference between a text file and a binary file with the same number', 'chỉ ra khác nhau giữa tệp văn bản và tệp nhị phân với cùng một con số'],
    ['explain what `FILE *` is and why closing matters', 'giải thích `FILE *` là gì và vì sao phải đóng tệp'],
    ['know in which folder the program looks for a file', 'biết chương trình tìm tệp ở thư mục nào'],
  ),
  than: `
${x.h('A file is a row of bytes with a name', 'Tệp là một dãy byte có tên')}
${x.p('Memory is a whiteboard: fast, but wiped when the program ends. A file (tệp) is a notebook on the shelf: slower, but still there tomorrow. On the disk there are only bytes. Whether they are "text" or "binary" is a question of how the program writes and reads them.', 'Bộ nhớ như tấm bảng trắng: nhanh, nhưng chương trình tắt là bị lau sạch. Tệp (file) như cuốn sổ trên kệ: chậm hơn, nhưng mai vẫn còn. Trên ổ đĩa chỉ có các byte. Gọi là "văn bản" hay "nhị phân" tuỳ vào cách chương trình ghi và đọc chúng.')}
${x.h('The same number, stored in two ways', 'Cùng một con số, lưu theo hai cách')}
${x.sh('101-hai', { 'main.c': R`
#include <stdio.h>

int main(void) {
    int n = 1234567;
    FILE *t = fopen("n.txt", "w");
    FILE *b = fopen("n.bin", "wb");
    if (t == NULL || b == NULL) return 1;
    fprintf(t, "%d", n);               // as characters ||| ghi thành ký tự
    fwrite(&n, sizeof n, 1, b);        // as the bytes in memory ||| ghi nguyên các byte trong bộ nhớ
    fclose(t);
    fclose(b);
    return 0;
}
` }, ['clang -std=c11 -Wall -Wextra main.c -o app && ./app', 'wc -c n.txt n.bin', 'cat n.txt; echo', 'xxd n.txt', 'xxd n.bin'])}
${x.p('`wc -c` counts bytes, `xxd` shows each byte in base 16. In the text file, `31 32 33…` are the codes of the characters 1, 2, 3: seven digits, seven bytes. In the binary file there are the four bytes of the `int`. 1234567 is 0012d687 in base 16; this machine stores the lowest byte first, so you see `87d6 1200`.', '`wc -c` đếm byte, `xxd` hiện từng byte ở hệ 16. Trong tệp văn bản, `31 32 33…` là mã của các ký tự 1, 2, 3: bảy chữ số, bảy byte. Trong tệp nhị phân là bốn byte của số `int`. 1234567 ở hệ 16 là 0012d687; máy này cất byte thấp trước, nên bạn thấy `87d6 1200`.')}
${x.tb([['', ''], ['Text file', 'Tệp văn bản'], ['Binary file', 'Tệp nhị phân']], [
  [['Can you read it in an editor?', 'Mở bằng trình soạn thảo đọc được không?'], ['yes', 'được'], ['no', 'không']],
  [['Size of an `int`', 'Kích thước một `int`'], ['1 to 11 characters', '1 đến 11 ký tự'], ['always 4 bytes (here)', 'luôn 4 byte (trên máy này)']],
  [['Jump to record number 50', 'Nhảy tới bản ghi thứ 50'], ['you must read the lines before it', 'phải đọc các dòng trước đó'], ['computed directly: 50 × size', 'tính ra ngay: 50 × kích thước']],
  [['Functions', 'Hàm dùng'], '`fprintf`, `fscanf`, `fgets`', '`fwrite`, `fread`'],
  [['Move to another computer', 'Mang sang máy khác'], ['easy', 'dễ'], ['the other machine may order the bytes differently', 'máy kia có thể xếp byte theo thứ tự khác']],
])}
${x.h('What FILE * is', 'FILE * là gì')}
${x.p('`fopen` gives you a pointer to a record kept by the library: which file, how far you have read, and a **buffer** (bộ đệm). You never look inside; you hand the pointer to the other functions. The buffer matters: what you write waits in memory first and goes to the disk in larger pieces. `fclose` sends the rest.', '`fopen` đưa bạn con trỏ tới một hồ sơ do thư viện giữ: đang làm việc với tệp nào, đọc tới đâu, và một **bộ đệm** (buffer). Bạn không cần nhìn vào trong; chỉ đưa con trỏ đó cho các hàm khác. Bộ đệm quan trọng ở chỗ: những gì bạn ghi nằm chờ trong bộ nhớ trước, rồi xuống ổ đĩa theo từng khối. `fclose` gửi nốt phần còn lại.')}
${x.p('This program shows it. `_Exit(1)` stops the program on the spot, with no cleaning up, as a crash would.', 'Chương trình này cho thấy điều đó. `_Exit(1)` dừng chương trình ngay tại chỗ, không dọn dẹp gì, giống như khi bị sập.')}
${x.sh('101-dem', { 'main.c': R`
#include <stdio.h>
#include <stdlib.h>

int main(int argc, char *argv[]) {
    FILE *f = fopen("note.txt", "w");
    if (f == NULL) return 1;
    fprintf(f, "important\n");
    if (argc > 1 && argv[1][0] == 'c') fclose(f);   // close first ||| đóng trước
    _Exit(1);                                       // stop at once ||| dừng ngay
}
` }, ['clang -std=c11 -Wall -Wextra main.c -o app', './app; wc -c < note.txt', './app c; wc -c < note.txt'], { hong: true })}
${x.p('Without `fclose` the file has 0 bytes here: the text was still in the buffer. (What happens to the buffer in such a stop depends on the system.) With `fclose` all 10 bytes are on the disk. When a program ends normally, C closes its files for you, but do not build on that.', 'Không có `fclose` thì ở đây tệp có 0 byte: chữ vẫn còn nằm trong bộ đệm. (Bộ đệm ra sao khi dừng kiểu này còn tuỳ hệ điều hành.) Có `fclose` thì đủ 10 byte đã ở trên ổ đĩa. Khi chương trình kết thúc bình thường, C tự đóng tệp giúp, nhưng đừng dựa vào điều đó.')}
${x.h('Where is my file?', 'Tệp của tôi nằm ở đâu?')}
${x.p('A name like `"diem.txt"` means the **current folder** (thư mục hiện hành) of the running program, which is not always the folder of the `.c` file. If a file "does not exist" although you can see it, this is usually why. For a test, let the program write a file and look where it appears.', 'Một cái tên như `"diem.txt"` nghĩa là tìm trong **thư mục hiện hành** (current folder) của chương trình đang chạy, không phải lúc nào cũng là thư mục chứa tệp `.c`. Bạn nhìn thấy tệp mà chương trình báo "không có" thì thường là do vậy. Muốn biết, hãy cho chương trình ghi một tệp rồi xem nó hiện ra ở đâu.')}
${x.loi()}
${x.p('**Writing a Windows path with single backslashes.** Type `"C:\\\\temp\\\\new.txt"`, each sign doubled; with single signs, `\\t` is a tab and `\\n` a new line. `"C:/temp/new.txt"` also works on Windows and is easier to type (not run here).', '**Viết đường dẫn Windows với một dấu gạch chéo ngược.** Phải viết `"C:\\\\temp\\\\new.txt"`; nếu chỉ viết một dấu thì `\\t` là dấu tab và `\\n` là xuống dòng. Viết `"C:/temp/new.txt"` cũng dùng được trên Windows và dễ gõ hơn (chưa chạy thử ở đây).')}
${x.p('**Opening a binary file in Notepad** and thinking it is damaged. The strange signs are bytes that are not letters.', '**Mở tệp nhị phân bằng Notepad** rồi tưởng tệp hỏng. Các ký hiệu lạ là những byte không phải chữ cái.')}
${x.p('**Mixing up `FILE *` and the file name.** `f` is a pointer; the name is only used once, in `fopen`.', '**Lẫn `FILE *` với tên tệp.** `f` là con trỏ; tên tệp chỉ dùng một lần, trong `fopen`.')}
${x.bt(
  { q: ['Text or binary: a list of marks to open in Excel, a photo, the settings of a game that players may edit, one million measurements?', 'Nên dùng tệp văn bản hay nhị phân: danh sách điểm để mở bằng Excel, một tấm ảnh, cài đặt trò chơi mà người chơi được sửa, một triệu số đo?'], s: ['Text, binary, text, binary.', 'Văn bản, nhị phân, văn bản, nhị phân.'] },
  { q: ['How many bytes does the number −15 take in a text file? And in a binary file as an `int`?', 'Số −15 chiếm bao nhiêu byte trong tệp văn bản? Còn trong tệp nhị phân dạng `int`?'], s: ['3 (the sign and two digits), and 4.', '3 (dấu trừ và hai chữ số), và 4.'] },
  { q: ['Put the steps in order: use, open, close, check for `NULL`.', 'Xếp lại thứ tự: dùng, mở, đóng, kiểm tra `NULL`.'], s: ['Open, check, use, close.', 'Mở, kiểm tra, dùng, đóng.'] },
  { q: ['Write a program that creates `hello.txt` with two lines, then find the file on your disk and open it.', 'Viết chương trình tạo `hello.txt` có hai dòng, rồi tìm tệp đó trên ổ đĩa và mở ra xem.'], g: ['`fprintf(f, "line 1\\nline 2\\n");`', '`fprintf(f, "line 1\\nline 2\\n");`'] },
)}
${x.may()}
`}));

export const b102 = bai((x, t) => ({
  mt: x.mt(
    ['write lines to a text file and read them back', 'ghi các dòng vào tệp văn bản rồi đọc lại'],
    ['choose between the modes `r`, `w`, `a`', 'chọn đúng giữa các chế độ `r`, `w`, `a`'],
    ['write the reading loop that stops at the right moment', 'viết vòng lặp đọc dừng đúng lúc'],
    ['report clearly when a file cannot be opened', 'báo rõ ràng khi không mở được tệp'],
  ),
  than: `
${x.h('A complete round trip', 'Trọn một vòng ghi rồi đọc')}
${x.run('102-vong', R`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("diem.txt", "w");
    if (f == NULL) {
        perror("diem.txt");
        return 1;
    }
    fprintf(f, "An 8.5\n");
    fprintf(f, "Binh 6\n");
    fprintf(f, "Chi 9\n");
    fclose(f);

    f = fopen("diem.txt", "r");
    if (f == NULL) {
        perror("diem.txt");
        return 1;
    }
    char name[20];
    double mark, sum = 0;
    int n = 0;
    while (fscanf(f, "%19s %lf", name, &mark) == 2) {
        printf("%-6s %4.1f\n", name, mark);
        sum += mark;
        n++;
    }
    fclose(f);
    if (n > 0) printf("%d students, average %.2f\n", n, sum / n);
    return 0;
}
`)}
${x.p('`fprintf` and `fscanf` are `printf` and `scanf` with one more argument in front: the file. The file has a **reading position** (vị trí đọc) that moves forward by itself.', '`fprintf` và `fscanf` chính là `printf` và `scanf` có thêm một đối số ở đầu: tệp nào. Tệp có một **vị trí đọc** (reading position) tự tiến về phía trước.')}
${x.tb([['Turn', 'Lượt'], ['`fscanf` returns', '`fscanf` trả về'], 'name', 'mark', 'n', 'sum'], [['1', '2', 'An', '8.5', '1', '8.5'], ['2', '2', 'Binh', '6', '2', '14.5'], ['3', '2', 'Chi', '9', '3', '23.5'], ['4', ['−1 (`EOF`): stop', '−1 (`EOF`): dừng'], ['unchanged', 'không đổi'], ['unchanged', 'không đổi'], '3', '23.5']])}
${x.p('`== 2` means "both values were read". It ends the loop at the end of the file and also when a line is damaged.', '`== 2` nghĩa là "đọc được cả hai giá trị". Nó kết thúc vòng lặp khi hết tệp, và cả khi gặp một dòng bị hỏng.')}
${x.h('The three modes compared', 'So sánh ba chế độ mở')}
${x.tb([['Mode', 'Chế độ'], ['File exists', 'Tệp đã có'], ['File does not exist', 'Tệp chưa có']], [
  ['`"r"`', ['opened at the beginning', 'mở, đứng ở đầu tệp'], ['`fopen` returns `NULL`', '`fopen` trả về `NULL`']],
  ['`"w"`', ['**emptied at once**', '**bị xoá sạch ngay**'], ['created', 'được tạo mới']],
  ['`"a"`', ['kept; you write at the end', 'giữ nguyên; ghi vào cuối'], ['created', 'được tạo mới']],
])}
${x.run('102-che-do', R`
#include <stdio.h>

void writeLine(const char *mode, const char *text) {
    FILE *f = fopen("log.txt", mode);
    if (f == NULL) return;
    fprintf(f, "%s\n", text);
    fclose(f);
}

int main(void) {
    writeLine("w", "one");
    writeLine("a", "two");
    writeLine("w", "three");      // one and two are gone ||| one và two đã mất
    writeLine("a", "four");
    FILE *f = fopen("log.txt", "r");
    if (f == NULL) return 1;
    char line[50];
    while (fgets(line, sizeof line, f) != NULL) printf("%s", line);
    fclose(f);
    return 0;
}
`)}
${x.p('`fgets` reads a full line, spaces included, and returns `NULL` at the end. Use it when a line contains names with spaces.', '`fgets` đọc trọn một dòng, kể cả dấu cách, và trả về `NULL` khi hết tệp. Hãy dùng nó khi trong dòng có họ tên nhiều từ.')}
${x.h('Saying why it failed', 'Nói rõ vì sao không mở được')}
${x.run('102-loi', R`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("missing.txt", "r");
    if (f == NULL) {
        perror("missing.txt");
        return 1;
    }
    fclose(f);
    return 0;
}
`, { hong: true })}
${x.p('`perror` prints your text followed by the reason given by the system.', '`perror` in chữ của bạn, kèm lý do hệ thống đưa ra.')}
${x.loi()}
${x.p('**`while (!feof(f))`.** `feof` becomes true only **after** a reading has failed. So the last line is handled twice. This is one of the best-known mistakes with files.', '**`while (!feof(f))`.** `feof` chỉ thành đúng **sau khi** một lần đọc đã thất bại. Vì vậy dòng cuối bị xử lý hai lần. Đây là một trong những lỗi về tệp nổi tiếng nhất.')}
${x.run('102-feof', R`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("num.txt", "w");
    if (f == NULL) return 1;
    fprintf(f, "10\n20\n");
    fclose(f);

    f = fopen("num.txt", "r");
    if (f == NULL) return 1;
    int x;
    while (!feof(f)) {
        fscanf(f, "%d", &x);
        printf("%d ", x);
    }
    printf("\n");
    fclose(f);
    return 0;
}
`)}
${x.p('Two numbers in the file, three on the screen. Write `while (fscanf(f, "%d", &x) == 1)`.', 'Trong tệp có hai số, màn hình hiện ba. Hãy viết `while (fscanf(f, "%d", &x) == 1)`.')}
${x.p('**No check for `NULL`.** Reading from a file that did not open is undefined behaviour, usually a crash.', '**Không kiểm tra `NULL`.** Đọc từ một tệp chưa mở được là hành vi không xác định, thường là chương trình sập.')}
${x.p('**Using `"w"` to add a line.** All old data disappears at the moment of `fopen`, even if you write nothing.', '**Dùng `"w"` để thêm một dòng.** Dữ liệu cũ mất ngay lúc `fopen`, kể cả khi bạn chưa ghi gì.')}
${x.p('**Reading and writing with different formats.** If you write `An;8.5` you must read with `"%19[^;];%lf"`, not with `"%s %lf"`.', '**Ghi một kiểu, đọc một kiểu.** Nếu ghi `An;8.5` thì phải đọc bằng `"%19[^;];%lf"`, không đọc bằng `"%s %lf"`.')}
${x.bt(
  { q: ['Write the squares of 1 to 10 to `squares.txt`, one per line.', 'Ghi bình phương của 1 đến 10 vào `squares.txt`, mỗi dòng một số.'], g: ['Open once, loop, close once. Do not open inside the loop.', 'Mở một lần, lặp, đóng một lần. Đừng mở tệp trong vòng lặp.'] },
  { q: ['Read the whole numbers of a file and print how many there are and the largest.', 'Đọc các số nguyên trong một tệp, in ra có bao nhiêu số và số lớn nhất.'], g: ['The largest starts with the first number that was read.', 'Số lớn nhất bắt đầu từ số đầu tiên đọc được.'], s: x.run('102-bt2', R`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("in.txt", "r");
    if (f == NULL) {
        perror("in.txt");
        return 1;
    }
    int x, max = 0, n = 0;
    while (fscanf(f, "%d", &x) == 1) {
        if (n == 0 || x > max) max = x;
        n++;
    }
    fclose(f);
    if (n == 0) printf("empty\n");
    else printf("n = %d, max = %d\n", n, max);
    return 0;
}
`, { tep: { 'in.txt': '-4 -9\n-2 -7\n' } }) },
  { q: ['Count the lines and the characters of a text file.', 'Đếm số dòng và số ký tự của một tệp văn bản.'], g: ['Read with `int c = fgetc(f)` until `EOF`; every `\\n` is one line.', 'Đọc bằng `int c = fgetc(f)` tới khi gặp `EOF`; mỗi `\\n` là một dòng.'], s: x.run('102-bt3', R`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("in.txt", "r");
    if (f == NULL) return 1;
    int c, lines = 0, chars = 0;
    while ((c = fgetc(f)) != EOF) {
        chars++;
        if (c == '\n') lines++;
    }
    fclose(f);
    printf("%d lines, %d characters\n", lines, chars);
    return 0;
}
`, { tep: { 'in.txt': 'Hoc C\nmoi ngay\n' } }) },
  { q: ['Copy a file, changing every small letter into a capital letter.', 'Chép một tệp sang tệp khác, đổi mọi chữ thường thành chữ hoa.'], g: ['Two files open at once: one with `"r"`, one with `"w"`. `fputc(toupper(c), out)`.', 'Mở hai tệp cùng lúc: một `"r"`, một `"w"`. `fputc(toupper(c), out)`.'] },
)}
${x.mayS()}
`}));

export const ws5 = bai((x, t) => ({
  mt: x.mt(
    ['save an array of structs to a text file and load it again', 'lưu mảng struct ra tệp văn bản và nạp lại'],
    ['add one record without losing the old ones', 'thêm một bản ghi mà không mất dữ liệu cũ'],
    ['choose a file format that survives names with spaces', 'chọn định dạng tệp chịu được họ tên có dấu cách'],
  ),
  than: `
${x.h('Requirement in detail', 'Yêu cầu chi tiết')}
${x.tb([['Function', 'Hàm'], ['Mode', 'Chế độ mở'], ['Job', 'Việc']], [
  ['`ghiFile`', '`"w"`', ['writes all n students; returns 1 or 0', 'ghi cả n sinh viên; trả về 1 hoặc 0']],
  ['`ghiThem`', '`"a"`', ['adds one student at the end', 'thêm một sinh viên vào cuối']],
  ['`docFile`', '`"r"`', ['fills the array; returns how many were read', 'điền vào mảng; trả về số người đọc được']],
])}
${x.h('Decide the format first', 'Quyết định định dạng trước')}
${x.p('One student per line, fields separated by `;`:', 'Mỗi sinh viên một dòng, các trường cách nhau bằng `;`:')}
<pre><code class="language-text">Nguyen Van An;19;7.5
Tran Binh;20;4.0</code></pre>
${x.p('Why not a space? "Nguyen Van An 19 7.5" would break `%s`, because the name itself contains spaces. The reading format is `" %29[^;];%d;%lf"`: a name up to the `;`, the sign `;`, a whole number, `;`, a real number.', 'Sao không dùng dấu cách? "Nguyen Van An 19 7.5" làm hỏng `%s`, vì trong tên đã có dấu cách. Định dạng đọc là `" %29[^;];%d;%lf"`: tên cho tới dấu `;`, dấu `;`, một số nguyên, `;`, một số thực.')}
${x.h('Plan', 'Kế hoạch từng bước')}
${x.ol(
  ['Take the struct and the table function from Workshop 3.', 'Lấy lại struct và hàm in bảng ở Workshop 3.'],
  ['Write `ghiFile` with two fixed students. Open the file in an editor and look at it.', 'Viết `ghiFile` với hai sinh viên ghi sẵn. Mở tệp bằng trình soạn thảo để xem.'],
  ['Write `docFile`. Print the table from what was read, not from the old array.', 'Viết `docFile`. In bảng từ dữ liệu vừa đọc, không in từ mảng cũ.'],
  ['Write `ghiThem`, then read again. There must be one more row.', 'Viết `ghiThem`, rồi đọc lại. Phải có thêm một hàng.'],
  ['Connect the keyboard input and, if you like, a menu.', 'Nối phần nhập từ bàn phím và, nếu muốn, một menu.'],
)}
${x.h('Expected run', 'Lần chạy mẫu')}
<details><summary>${t('Full solution and its real output', 'Lời giải đầy đủ và kết quả chạy thật')}</summary>
${x.run('ws5', R`
#include <stdio.h>
#define MAX 100
#define TEP "sinhvien.txt"

typedef struct {
    char ten[30];
    int tuoi;
    double diem;
} SinhVien;

int ghiFile(const SinhVien ds[], int n) {
    FILE *f = fopen(TEP, "w");
    if (f == NULL) return 0;
    for (int i = 0; i < n; i++) {
        fprintf(f, "%s;%d;%.1f\n", ds[i].ten, ds[i].tuoi, ds[i].diem);
    }
    fclose(f);
    return 1;
}

int ghiThem(SinhVien sv) {
    FILE *f = fopen(TEP, "a");
    if (f == NULL) return 0;
    fprintf(f, "%s;%d;%.1f\n", sv.ten, sv.tuoi, sv.diem);
    fclose(f);
    return 1;
}

int docFile(SinhVien ds[], int max) {
    FILE *f = fopen(TEP, "r");
    if (f == NULL) return 0;
    int n = 0;
    while (n < max && fscanf(f, " %29[^;];%d;%lf", ds[n].ten, &ds[n].tuoi, &ds[n].diem) == 3) {
        n++;
    }
    fclose(f);
    return n;
}

void inBang(const SinhVien ds[], int n) {
    for (int i = 0; i < n; i++) {
        printf("%d. %-20s %3d %5.1f\n", i + 1, ds[i].ten, ds[i].tuoi, ds[i].diem);
    }
}

SinhVien nhapMot(void) {
    SinhVien sv;
    printf("Name: ");
    scanf(" %29[^\n]", sv.ten);
    printf("Age and mark: ");
    scanf("%d %lf", &sv.tuoi, &sv.diem);
    return sv;
}

int main(void) {
    SinhVien ds[MAX], docLai[MAX];
    int n;
    printf("How many? ");
    scanf("%d", &n);
    if (n < 1 || n > MAX) return 0;
    for (int i = 0; i < n; i++) ds[i] = nhapMot();
    if (!ghiFile(ds, n)) {
        perror(TEP);
        return 1;
    }
    inBang(docLai, docFile(docLai, MAX));
    printf("-- one more --\n");
    ghiThem(nhapMot());
    inBang(docLai, docFile(docLai, MAX));
    return 0;
}
`, { nhap: ['2', 'Nguyen Van An', '19 7.5', 'Tran Binh', '20 4', 'Le Thi Chi', '19 9'] })}
</details>
${x.p('Trace of `docFile` on the final file: the loop reads 3 values, 3 values, 3 values, then −1 at the end of the file. It returns 3.', 'Chạy tay `docFile` trên tệp cuối cùng: vòng lặp đọc được 3 giá trị, 3 giá trị, 3 giá trị, rồi −1 khi hết tệp. Hàm trả về 3.')}
${x.loi()}
${x.ul(
  ['**After adding, only the new student is left.** You opened with `"w"` instead of `"a"`.', '**Thêm xong chỉ còn đúng sinh viên mới.** Bạn mở bằng `"w"` thay vì `"a"`.'],
  ['**The second name starts with a line break.** The space before `%29[^;]` is missing, so the end of the previous line becomes part of the name.', '**Tên thứ hai bắt đầu bằng dấu xuống dòng.** Thiếu dấu cách trước `%29[^;]`, nên dấu hết dòng của dòng trước lọt vào tên.'],
  ['**The new student does not appear.** You read before `fclose`; the text was still in the buffer.', '**Không thấy sinh viên mới.** Bạn đọc lại khi chưa `fclose`; chữ còn nằm trong bộ đệm.'],
  ['**The array overflows with a long file.** Keep the test `n < max` in the loop, and put it first.', '**Tệp dài làm tràn mảng.** Giữ phép kiểm tra `n < max` trong vòng lặp, và đặt nó ở đầu.'],
)}
${x.h('Tests to run before you hand in', 'Bảng kiểm thử trước khi nộp')}
${x.ul(
  ['Close the program, start it again and read the file: the data must still be there.', 'Tắt chương trình, mở lại rồi đọc tệp: dữ liệu phải còn đó.'],
  ['Delete the file, then read: no crash, 0 students.', 'Xoá tệp rồi đọc: không sập, 0 sinh viên.'],
  ['Add twice in a row: two more rows.', 'Thêm hai lần liền: có thêm hai hàng.'],
  ['A name with three words comes back complete.', 'Tên có ba từ đọc lại vẫn đủ.'],
)}
${x.bt(
  { q: ['Print the average mark, computed from the file only, without an array.', 'In điểm trung bình tính thẳng từ tệp, không dùng mảng.'], g: ['Read into one `SinhVien`, add, forget it, read the next.', 'Đọc vào một biến `SinhVien`, cộng điểm, bỏ đi, đọc người tiếp theo.'] },
  { q: ['Delete a student by name.', 'Xoá một sinh viên theo tên.'], g: ['Load everything, remove him from the array, then write the whole file again with `"w"`.', 'Nạp hết lên mảng, xoá khỏi mảng, rồi ghi lại cả tệp bằng `"w"`.'] },
  { q: ['Turn the program into a menu: 1 enter, 2 show, 3 add, 4 exit. At the start it loads the file by itself.', 'Đổi chương trình thành menu: 1 nhập, 2 xem, 3 thêm, 4 thoát. Khi mở lên, chương trình tự nạp tệp.'], g: ['The menu of Workshop 2 and the three functions of this page.', 'Menu của Workshop 2 và ba hàm của trang này.'] },
)}
${x.mayS()}
`}));
