/**
 * Python: đề FE. Soạn 25/12/2026 từ bài học của khoá (chương 0 tới 12), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/PYTHON-FE.mjs --apply
 */
import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "python",
 "ten": [
  "Python",
  "Python"
 ],
 "ngon": "python",
 "may": [
  "Python 3.10 or newer, standard library only",
  "Python 3.10 trở lên, chỉ thư viện chuẩn"
 ],
 "duoi": ".py",
 "lenh": "python Q1.py",
 "loai": "FE",
 "thuTu": 4,
 "ma": "FE",
 "tu": 0,
 "den": 12,
 "tenEn": "Final Exam: the whole Python course (50 questions)",
 "tenVi": "Thi cuối khoá: toàn bộ khoá Python (50 câu)",
 "moTaEn": "This exam tests practical Python 3.15 skills from setup and core syntax through data structures, classes, files, and modern project tooling. Questions focus on realistic bugs, edge cases, and engineering trade-offs rather than memorized definitions. Covers Chapters 7 through 12 of Python 3.15 for working developers: pytest, resilient HTTP clients, asyncio and concurrent.futures, NumPy, pandas, SQLite, CLI design, and scheduled operations. Focuses on real production failure modes, subtle bugs, and operational trade-offs.",
 "moTaVi": "Đề thi đánh giá kỹ năng Python 3.15 thực tế từ cài đặt, cú pháp nền tảng đến cấu trúc dữ liệu, class, xử lý tệp và công cụ dự án hiện đại. Các câu hỏi tập trung vào lỗi hay gặp, ca biên và cách chọn giải pháp khi đi làm thay vì học thuộc định nghĩa. Bao phủ chương 7 đến 12 của khoá Python 3.15 cho người đi làm: pytest, HTTP client chịu lỗi, asyncio và concurrent.futures, NumPy, pandas, SQLite, thiết kế CLI và vận hành định kỳ. Tập trung vào tình huống lỗi thật khi đi làm, bẫy tinh vi và quyết định kỹ thuật.",
 "cau": [
  {
   "ch": 0,
   "nguon": "py-0-1-cai-dat",
   "en": "<p>A teammate creates <code>.venv</code> and installs <code>openpyxl</code> inside it. Later they open a new terminal tab and run <code>python3 report.py</code>, getting <code>ModuleNotFoundError: No module named 'openpyxl'</code>. Running <code>python3 -c \"import sys; print(sys.prefix == sys.base_prefix)\"</code> prints <code>True</code>. What does that prove, and how do you fix it?</p>",
   "vi": "<p>Một đồng nghiệp tạo <code>.venv</code> và cài <code>openpyxl</code> vào đó. Lát sau họ mở tab terminal mới, chạy <code>python3 report.py</code> thì gặp <code>ModuleNotFoundError: No module named 'openpyxl'</code>. Chạy <code>python3 -c \"import sys; print(sys.prefix == sys.base_prefix)\"</code> in ra <code>True</code>. Kết quả đó chứng tỏ điều gì và sửa thế nào?</p>",
   "pa": [
    [
     "The tab is using global Python outside <code>.venv</code>; activate <code>.venv</code> or run <code>.venv/bin/python report.py</code>.",
     "Tab mới đang dùng Python hệ thống ngoài <code>.venv</code>; cần bật <code>.venv</code> hoặc chạy <code>.venv/bin/python report.py</code>."
    ],
    [
     "The <code>.venv</code> folder is broken and must be removed, then rebuilt by installing <code>openpyxl</code> with <code>sudo pip install</code>.",
     "Thư mục <code>.venv</code> đã bị hỏng và cần xoá đi, sau đó dựng lại rồi cài <code>openpyxl</code> bằng lệnh <code>sudo pip install</code>."
    ],
    [
     "Python ignored <code>.venv</code> because the script is missing <code>import venv</code> at the top of <code>report.py</code> before other imports.",
     "Python bỏ qua <code>.venv</code> vì tệp <code>report.py</code> thiếu dòng <code>import venv</code> ở đầu tệp trước các lệnh import khác."
    ],
    [
     "<code>openpyxl</code> was installed under a different folder name, so you must commit <code>.venv</code> to git and restart the shell.",
     "<code>openpyxl</code> bị cài nhầm vào thư mục khác, nên cần commit cả <code>.venv</code> lên git rồi mở lại shell."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Inside a virtual environment, <code>sys.prefix</code> differs from <code>sys.base_prefix</code>, so <code>True</code> proves the new terminal tab is running the non-venv Python first on <code>PATH</code>. Activating <code>.venv</code> or invoking <code>.venv/bin/python</code> directly fixes it. Using <code>sudo pip install</code> bypasses OS protection and installs into the system Python instead of isolating the project.",
   "gtVi": "Trong môi trường ảo, <code>sys.prefix</code> khác <code>sys.base_prefix</code>, nên <code>True</code> chứng tỏ tab mới đang chạy bản Python ngoài <code>.venv</code> đứng đầu trong <code>PATH</code>. Chỉ cần kích hoạt <code>.venv</code> hoặc gọi thẳng <code>.venv/bin/python</code>. Cách dùng <code>sudo pip install</code> rất dễ làm hỏng Python của hệ điều hành thay vì cô lập gói cho dự án."
  },
  {
   "ch": 0,
   "nguon": "py-0-2-script-dau-tien",
   "en": "<p>A developer moving from JavaScript writes the following script and types <code>2</code> at the prompt:</p><pre><code>weight = input(\"Weight in kg: \")\nprint(15000 + weight * 4000)</code></pre><p>What happens in Python 3.15?</p>",
   "vi": "<p>Một bạn chuyển từ JavaScript sang viết đoạn script sau rồi gõ <code>2</code> khi chương trình hỏi:</p><pre><code>weight = input(\"Weight in kg: \")\nprint(15000 + weight * 4000)</code></pre><p>Chuyện gì xảy ra trong Python 3.15?</p>",
   "pa": [
    [
     "It raises <code>TypeError</code> on line 2 because <code>weight * 4000</code> creates a long string that cannot be added to <code>int</code>.",
     "Báo <code>TypeError</code> ở dòng 2 vì <code>weight * 4000</code> tạo chuỗi lặp dài rồi không cộng được với <code>int</code>."
    ],
    [
     "It prints <code>23000</code> because Python converts <code>\"2\"</code> to a number during multiplication before adding <code>15000</code>.",
     "In ra <code>23000</code> vì Python tự đổi <code>\"2\"</code> sang số khi nhân trước rồi mới cộng thêm <code>15000</code>."
    ],
    [
     "It raises <code>ValueError</code> on line 2 because multiplying a text string by an integer is not allowed in Python.",
     "Báo <code>ValueError</code> ở dòng 2 vì trong Python không được phép nhân một chuỗi ký tự với một số nguyên."
    ],
    [
     "It prints <code>\"15000\"</code> followed by 4,000 copies of <code>\"2\"</code> because <code>+</code> converts the integer into text first.",
     "In ra <code>\"15000\"</code> nối liền với 4.000 chữ số <code>\"2\"</code> vì toán tử <code>+</code> tự đổi số nguyên thành chuỗi trước."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>input()</code> always returns a <code>str</code>, so <code>\"2\" * 4000</code> is valid in Python and repeats the string 4,000 times, then <code>15000 + ...</code> fails with <code>TypeError</code> because Python refuses to add <code>int</code> and <code>str</code>. Unlike JavaScript, Python neither coerces <code>\"2\"</code> to a number for <code>*</code> nor turns <code>15000</code> into text for <code>+</code>.",
   "gtVi": "<code>input()</code> luôn trả về <code>str</code> nên <code>\"2\" * 4000</code> chạy hợp lệ và lặp chuỗi 4.000 lần, sau đó phép cộng <code>15000 + ...</code> báo <code>TypeError</code> do không cộng được <code>int</code> với <code>str</code>. Khác với JavaScript, Python không âm thầm ép <code>\"2\"</code> thành số khi gặp <code>*</code>, cũng không đổi <code>15000</code> thành chuỗi khi gặp <code>+</code>."
  },
  {
   "ch": 0,
   "nguon": "py-0-3-js-sang-python",
   "en": "<p>A developer coming from JavaScript tests several short expressions in Python 3.15. Which TWO statements accurately describe Python's behavior? (Choose TWO)</p>",
   "vi": "<p>Một lập trình viên chuyển từ JavaScript sang thử vài biểu thức ngắn trong Python 3.15. Hai phát biểu nào dưới đây mô tả đúng hành vi của Python? (Chọn HAI)</p>",
   "pa": [
    [
     "<code>sorted([10, 9, 2])</code> compares values numerically and returns <code>[2, 9, 10]</code> rather than sorting as text.",
     "<code>sorted([10, 9, 2])</code> so sánh theo giá trị số và trả về <code>[2, 9, 10]</code> chứ không xếp theo chuỗi."
    ],
    [
     "Evaluating <code>1 / 0</code> raises <code>ZeroDivisionError</code> immediately instead of returning an <code>Infinity</code> value.",
     "Biểu thức <code>1 / 0</code> ném ngay <code>ZeroDivisionError</code> thay vì trả về một giá trị vô cực như <code>Infinity</code>."
    ],
    [
     "Evaluating <code>\"5\" + 2</code> silently converts <code>2</code> to text and returns <code>\"52\"</code> just like in JavaScript.",
     "Biểu thức <code>\"5\" + 2</code> tự đổi <code>2</code> thành chuỗi rồi trả về <code>\"52\"</code> giống hệt trong JavaScript."
    ],
    [
     "Reading <code>d.missing</code> on a plain <code>dict</code> returns <code>None</code> when that key is absent from the dict.",
     "Truy cập <code>d.missing</code> trên một <code>dict</code> thường trả về <code>None</code> khi khoá đó không có trong dict."
    ],
    [
     "Boolean expressions using <code>and</code> or <code>or</code> always return <code>True</code> or <code>False</code> instead of an operand.",
     "Biểu thức dùng <code>and</code> hoặc <code>or</code> luôn trả về <code>True</code> hay <code>False</code> thay vì một trong hai toán hạng."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Python's <code>sorted()</code> sorts numbers numerically (<code>[2, 9, 10]</code>) and <code>1 / 0</code> raises <code>ZeroDivisionError</code> right where the mistake happens. By contrast, <code>\"5\" + 2</code> raises <code>TypeError</code>, <code>d.missing</code> raises <code>AttributeError</code> because dicts do not expose keys as attributes, and <code>and</code>/<code>or</code> return one of their operands just like JavaScript's <code>&amp;&amp;</code>/<code>||</code>.",
   "gtVi": "Trong Python, <code>sorted()</code> sắp số theo giá trị số (<code>[2, 9, 10]</code>) và <code>1 / 0</code> dừng ngay với <code>ZeroDivisionError</code>. Ngược lại, <code>\"5\" + 2</code> báo <code>TypeError</code>, <code>d.missing</code> báo <code>AttributeError</code> vì dict không truy cập khoá bằng dấu chấm, còn <code>and</code>/<code>or</code> trả về một trong hai toán hạng giống <code>&amp;&amp;</code>/<code>||</code> của JavaScript."
  },
  {
   "ch": 1,
   "nguon": "py-1-1-kieu-du-lieu",
   "en": "<p>An invoice spec requires \"half cents always round up\" (<code>2.675</code> must become <code>2.68</code>). A script runs <code>round(2.675, 2)</code> and prints <code>2.67</code>. Why did that happen, and how should the code enforce the rule?</p>",
   "vi": "<p>Quy định kế toán yêu cầu \"nửa xu luôn làm tròn lên\" (<code>2.675</code> phải thành <code>2.68</code>). Script gọi <code>round(2.675, 2)</code> lại in ra <code>2.67</code>. Vì sao xảy ra chuyện này và sửa thế nào cho đúng luật?</p>",
   "pa": [
    [
     "Binary <code>float</code> stores <code>2.675</code> slightly below 2.675; use <code>Decimal(\"2.675\").quantize(Decimal(\"0.01\"), rounding=ROUND_HALF_UP)</code>.",
     "Số <code>float</code> lưu <code>2.675</code> hơi nhỏ hơn 2.675; dùng <code>Decimal(\"2.675\").quantize(Decimal(\"0.01\"), rounding=ROUND_HALF_UP)</code>."
    ],
    [
     "<code>round()</code> truncates digits after the second decimal place like <code>int()</code>; pass <code>round(2.675, 2, rounding=\"up\")</code> instead.",
     "<code>round()</code> cắt bỏ chữ số sau hàng thập phân thứ hai giống <code>int()</code>; cần gọi <code>round(2.675, 2, rounding=\"up\")</code>."
    ],
    [
     "<code>float</code> rounds odd digits down by default; wrap the float as <code>Decimal(2.675).quantize(Decimal(\"0.01\"), rounding=ROUND_HALF_UP)</code>.",
     "<code>float</code> mặc định làm tròn xuống với chữ số lẻ; chỉ cần bọc float bằng <code>Decimal(2.675).quantize(Decimal(\"0.01\"), rounding=ROUND_HALF_UP)</code>."
    ],
    [
     "<code>round(x, 2)</code> works only on integers in Python 3.15; multiply by 100, call <code>int(2.675 * 100)</code>, and divide by 100.",
     "<code>round(x, 2)</code> chỉ đúng với số nguyên trong Python 3.15; cần nhân 100, gọi <code>int(2.675 * 100)</code> rồi chia lại cho 100."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In binary floating point, <code>2.675</code> is stored as roughly <code>2.6749999999999998</code>, so it rounds down to <code>2.67</code>, and Python's <code>round()</code> also uses round-half-to-even. Passing a <code>str</code> into <code>Decimal(\"2.675\")</code> with <code>ROUND_HALF_UP</code> avoids both issues; wrapping the float with <code>Decimal(2.675)</code> keeps the binary error and still gives <code>2.67</code>.",
   "gtVi": "Trong nhị phân, <code>float</code> lưu <code>2.675</code> thành khoảng <code>2.6749999999999998</code> nên bị làm tròn xuống <code>2.67</code>, chưa kể <code>round()</code> còn dùng quy tắc làm tròn về số chẵn. Tạo <code>Decimal(\"2.675\")</code> từ chuỗi kèm <code>ROUND_HALF_UP</code> giải quyết dứt điểm; còn <code>Decimal(2.675)</code> truyền thẳng float vẫn giữ nguyên sai số nhị phân và tiếp tục ra <code>2.67</code>."
  },
  {
   "ch": 1,
   "nguon": "py-1-2-chuoi",
   "en": "<p>Your signup check blocks duplicate usernames, yet two accounts appear identically as <code>admin</code> on screen. Even after running <code>unicodedata.normalize(\"NFC\", name)</code> on both strings, <code>a == b</code> still returns <code>False</code>. What is the likely cause, and how do you inspect and block it for ASCII usernames?</p>",
   "vi": "<p>Chức năng đăng ký đã chặn trùng tên, nhưng trên màn hình vẫn hiện hai tài khoản giống hệt nhau là <code>admin</code>. Kể cả sau khi chạy <code>unicodedata.normalize(\"NFC\", name)</code> cho cả hai, <code>a == b</code> vẫn là <code>False</code>. Nguyên nhân dễ xảy ra nhất là gì, và kiểm tra, chặn cách nào cho tên dùng ASCII?</p>",
   "pa": [
    [
     "One name contains a lookalike non-ASCII character (such as Cyrillic <code>\\u0430</code>); inspect with <code>ascii(name)</code> and enforce <code>name.isascii()</code>.",
     "Một tên chứa ký tự ngoài ASCII trông giống chữ Latin (như <code>\\u0430</code>); soi bằng <code>ascii(name)</code> và chặn bằng <code>name.isascii()</code>."
    ],
    [
     "One name was typed on macOS in NFD form; convert both strings with <code>unicodedata.normalize(\"NFD\", name)</code> before comparing.",
     "Một tên được gõ trên macOS ở dạng NFD; chỉ cần đổi cả hai chuỗi bằng <code>unicodedata.normalize(\"NFD\", name)</code> trước khi so sánh."
    ],
    [
     "One name has hidden case differences that <code>NFC</code> ignores; compare with <code>a.casefold() == b.casefold()</code> to merge them.",
     "Một tên có khác biệt hoa thường mà <code>NFC</code> bỏ qua; chỉ cần so bằng <code>a.casefold() == b.casefold()</code> là gom được thành một."
    ],
    [
     "Python compares object identity for strings built from user input; strip whitespace and compare using <code>a is b</code> instead.",
     "Python so sánh địa chỉ bộ nhớ với chuỗi do người dùng nhập; cần cắt khoảng trắng hai đầu rồi so bằng toán tử <code>is</code> thay cho <code>==</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>NFC</code> merges combining accents of the same script, not different scripts like Latin <code>a</code> versus Cyrillic <code>\\u0430</code>. Printing <code>ascii(name)</code> reveals the escaped non-ASCII code point, and checking <code>name.isascii()</code> rejects lookalike characters at signup. Switching to <code>NFD</code> or <code>casefold()</code> will never make Cyrillic and Latin characters equal.",
   "gtVi": "<code>NFC</code> chỉ gộp chữ với dấu rời trong cùng bảng chữ cái, không biến ký tự Kirin <code>\\u0430</code> thành chữ <code>a</code> Latin. In <code>ascii(name)</code> sẽ lộ ngay mã ký tự ẩn, còn <code>name.isascii()</code> chặn các ký tự đội lốt ở cửa vào. Đổi sang <code>NFD</code> hay <code>casefold()</code> đều không làm hai ký tự khác bảng chữ cái này bằng nhau."
  },
  {
   "ch": 1,
   "nguon": "py-1-4-vong-lap",
   "en": "<p>A script guards <code>int(raw)</code> with <code>if raw.isdigit():</code> to reject invalid quantities. When a user pastes <code>\"100²\"</code> from a spreadsheet note, the guard passes and <code>int(raw)</code> still crashes with <code>ValueError</code>. Why did that happen, and what fixes the guard?</p>",
   "vi": "<p>Một script đặt chốt kiểm <code>if raw.isdigit():</code> trước <code>int(raw)</code> để chặn số lượng sai. Khi người dùng dán chuỗi <code>\"100²\"</code> từ ghi chú bảng tính vào, chốt kiểm cho qua nhưng <code>int(raw)</code> vẫn sập với <code>ValueError</code>. Vì sao lỗi này xảy ra và sửa chốt kiểm thế nào?</p>",
   "pa": [
    [
     "<code>isdigit()</code> accepts Unicode superscripts like <code>\"²\"</code> that <code>int()</code> rejects; check <code>raw.isdecimal()</code> instead.",
     "<code>isdigit()</code> nhận cả chữ số mũ Unicode như <code>\"²\"</code> mà <code>int()</code> từ chối; hãy kiểm bằng <code>raw.isdecimal()</code>."
    ],
    [
     "<code>isdigit()</code> only checks the first character of the string; replace it with <code>all(ch.isdigit() for ch in raw)</code>.",
     "<code>isdigit()</code> chỉ kiểm ký tự đầu tiên của chuỗi; hãy thay bằng <code>all(ch.isdigit() for ch in raw)</code>."
    ],
    [
     "<code>int()</code> accepts only strings that pass <code>isnumeric()</code>; replace <code>raw.isdigit()</code> with <code>raw.isnumeric()</code>.",
     "<code>int()</code> chỉ nhận chuỗi qua được <code>isnumeric()</code>; hãy thay <code>raw.isdigit()</code> bằng <code>raw.isnumeric()</code>."
    ],
    [
     "<code>isdigit()</code> fails because of trailing whitespace around <code>\"100²\"</code>; call <code>raw.strip().isdigit()</code> before <code>int()</code>.",
     "<code>isdigit()</code> bị nhầm do khoảng trắng ẩn quanh <code>\"100²\"</code>; cần gọi <code>raw.strip().isdigit()</code> trước khi gọi <code>int()</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Python, both <code>\"100²\".isdigit()</code> and <code>\"100²\".isnumeric()</code> return <code>True</code> because superscript digits count as digits and numeric characters, yet <code>int()</code> only parses base-10 decimal digits. <code>raw.isdecimal()</code> returns <code>False</code> for <code>\"100²\"</code> and matches what <code>int()</code> accepts. Checking each character with <code>all(ch.isdigit() ...)</code> still returns <code>True</code> for <code>\"²\"</code>.",
   "gtVi": "Trong Python, cả <code>\"100²\".isdigit()</code> lẫn <code>\"100²\".isnumeric()</code> đều trả về <code>True</code> vì ký tự mũ vẫn được tính là chữ số, nhưng <code>int()</code> không đọc được. <code>raw.isdecimal()</code> trả về <code>False</code> cho <code>\"100²\"</code> và chỉ nhận đúng những chữ số mà <code>int()</code> đổi được. Viết <code>all(ch.isdigit() ...)</code> vẫn cho <code>\"²\"</code> lọt qua."
  },
  {
   "ch": 2,
   "nguon": "py-2-1-ham",
   "en": "<p>A developer calls a helper that calculates the average delivery fee:</p><pre><code>def avg_fee(*amounts, currency=\"VND\"):\n    if not amounts:\n        return \"no orders\"\n    return f\"{sum(amounts) // len(amounts):,} {currency}\"\n\nfees = [15_000, 25_000, 20_000]\nprint(avg_fee(fees))</code></pre><p>What happens when this runs, and how should the call be fixed?</p>",
   "vi": "<p>Một lập trình viên gọi hàm tính phí giao hàng trung bình như sau:</p><pre><code>def avg_fee(*amounts, currency=\"VND\"):\n    if not amounts:\n        return \"no orders\"\n    return f\"{sum(amounts) // len(amounts):,} {currency}\"\n\nfees = [15_000, 25_000, 20_000]\nprint(avg_fee(fees))</code></pre><p>Khi chạy thì chuyện gì xảy ra, và sửa lời gọi thế nào?</p>",
   "pa": [
    [
     "<code>sum(amounts)</code> raises <code>TypeError</code> because <code>amounts</code> is <code>([15000, 25000, 20000],)</code>; call <code>avg_fee(*fees)</code>.",
     "<code>sum(amounts)</code> báo <code>TypeError</code> vì <code>amounts</code> là <code>([15000, 25000, 20000],)</code>; sửa thành <code>avg_fee(*fees)</code>."
    ],
    [
     "It prints <code>20,000 VND</code> because <code>*amounts</code> automatically unpacks a single <code>list</code> argument into numbers.",
     "In ra <code>20,000 VND</code> vì tham số <code>*amounts</code> tự động tháo gói khi chỉ nhận đúng một đối số kiểu <code>list</code>."
    ],
    [
     "It raises <code>ValueError</code> on the line with the call because <code>currency</code> is keyword-only and must be passed explicitly.",
     "Báo <code>ValueError</code> ở dòng gọi hàm vì <code>currency</code> nằm sau dấu sao nên bắt buộc phải truyền rõ tên."
    ],
    [
     "It prints <code>no orders</code> because passing a list directly leaves <code>*amounts</code> empty; call <code>avg_fee(amounts=fees)</code>.",
     "In ra <code>no orders</code> vì truyền trực tiếp list khiến <code>*amounts</code> bị rỗng; cần gọi <code>avg_fee(amounts=fees)</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In a function definition, <code>*amounts</code> collects all positional arguments into a tuple, so <code>avg_fee(fees)</code> sets <code>amounts</code> to a 1-element tuple containing the list, causing <code>sum(amounts)</code> to fail with <code>TypeError</code> when adding <code>0</code> and a <code>list</code>. Passing <code>avg_fee(*fees)</code> spreads the list elements into positional arguments. Parameters after <code>*amounts</code> are keyword-only, but <code>currency=\"VND\"</code> already has a default value.",
   "gtVi": "Trong định nghĩa hàm, <code>*amounts</code> gom các đối số vị trí vào một tuple, nên <code>avg_fee(fees)</code> khiến <code>amounts</code> thành tuple 1 phần tử chứa cả list, làm <code>sum(amounts)</code> báo <code>TypeError</code> khi cộng <code>0</code> với <code>list</code>. Gọi <code>avg_fee(*fees)</code> sẽ rải từng phần tử trong list thành các đối số vị trí. Tham số <code>currency</code> đứng sau <code>*amounts</code> là keyword-only nhưng đã có giá trị mặc định <code>\"VND\"</code>."
  },
  {
   "ch": 2,
   "nguon": "py-2-2-scope",
   "en": "<p>What does the following code print, and what happens if you delete the <code>nonlocal total</code> line?</p><pre><code>def make_tracker():\n    total = 0\n    def add(amount):\n        nonlocal total\n        total += amount\n        return total\n    return add\n\na = make_tracker()\nb = make_tracker()\nprint(a(10), a(5), b(3))</code></pre>",
   "vi": "<p>Đoạn mã sau in ra gì, và chuyện gì xảy ra nếu xoá dòng <code>nonlocal total</code>?</p><pre><code>def make_tracker():\n    total = 0\n    def add(amount):\n        nonlocal total\n        total += amount\n        return total\n    return add\n\na = make_tracker()\nb = make_tracker()\nprint(a(10), a(5), b(3))</code></pre>",
   "pa": [
    [
     "<code>10 15 3</code>; removing <code>nonlocal total</code> raises <code>UnboundLocalError</code> on <code>total += amount</code>.",
     "<code>10 15 3</code>; xoá <code>nonlocal total</code> sẽ báo <code>UnboundLocalError</code> ở dòng <code>total += amount</code>."
    ],
    [
     "<code>10 15 18</code>; removing <code>nonlocal total</code> isolates <code>a</code> and <code>b</code> so the output becomes <code>10 15 3</code>.",
     "<code>10 15 18</code>; xoá <code>nonlocal total</code> sẽ tách riêng <code>a</code> với <code>b</code> để kết quả đổi thành <code>10 15 3</code>."
    ],
    [
     "<code>10 15 3</code>; removing <code>nonlocal total</code> starts a fresh local <code>total = 0</code> each call and prints <code>10 5 3</code>.",
     "<code>10 15 3</code>; xoá <code>nonlocal total</code> sẽ tạo biến cục bộ bằng 0 ở mỗi lần gọi và in <code>10 5 3</code>."
    ],
    [
     "<code>10 5 3</code>; removing <code>nonlocal total</code> lets <code>add</code> update the enclosing <code>total</code> and print <code>10 15 3</code>.",
     "<code>10 5 3</code>; xoá <code>nonlocal total</code> cho phép <code>add</code> cập nhật biến <code>total</code> bọc ngoài và in <code>10 15 3</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Each call to <code>make_tracker()</code> creates its own closure variable <code>total</code>, so <code>a</code> tracks <code>10</code> then <code>15</code> while <code>b</code> starts at <code>0</code> and returns <code>3</code>. Without <code>nonlocal total</code>, the augmented assignment <code>total += amount</code> marks <code>total</code> as local to <code>add</code>, causing <code>UnboundLocalError</code> when Python reads it before assignment. It never silently initializes a local variable to <code>0</code>.",
   "gtVi": "Mỗi lần gọi <code>make_tracker()</code> tạo ra một biến <code>total</code> riêng trong closure, nên <code>a</code> cộng dồn thành <code>10</code> rồi <code>15</code> còn <code>b</code> bắt đầu từ <code>0</code> và ra <code>3</code>. Nếu bỏ <code>nonlocal total</code>, phép gán <code>total += amount</code> khiến Python xem <code>total</code> là biến cục bộ của <code>add</code> và ném <code>UnboundLocalError</code> khi đọc trước lúc gán, chứ không hề tự gán bằng 0."
  },
  {
   "ch": 2,
   "nguon": "py-2-3-module",
   "en": "<p>An ops script <code>clean_inbox.py</code> sits inside a shared <code>/tmp/inbox/</code> folder where external users can upload files, and starts with <code>import json</code>. A security review flags running <code>python3 /tmp/inbox/clean_inbox.py</code> directly. Why is this risky, and how does <code>python3 -I</code> help?</p>",
   "vi": "<p>Một script vận hành <code>clean_inbox.py</code> nằm trong thư mục dùng chung <code>/tmp/inbox/</code> nơi người ngoài tải tệp lên được, và dòng đầu có <code>import json</code>. Đợt soát bảo mật cảnh báo không nên chạy thẳng <code>python3 /tmp/inbox/clean_inbox.py</code>. Vì sao cách chạy này rủi ro, và cờ <code>python3 -I</code> giúp gì?</p>",
   "pa": [
    [
     "Python searches the script folder first, so an uploaded <code>json.py</code> runs on import; <code>-I</code> omits it from <code>sys.path</code>.",
     "Python tìm thư mục script trước nên tệp <code>json.py</code> lạ sẽ chạy khi import; <code>-I</code> bỏ thư mục đó khỏi <code>sys.path</code>."
    ],
    [
     "Python automatically imports every <code>.py</code> file in the script folder on startup; <code>-I</code> restricts startup to the single file named.",
     "Python tự động import mọi tệp <code>.py</code> nằm trong thư mục script khi khởi động; <code>-I</code> giới hạn chỉ chạy đúng một tệp được nêu."
    ],
    [
     "Sharing a folder causes <code>sys.modules</code> to persist cached files across runs; <code>-I</code> clears <code>sys.modules</code> before launching the script.",
     "Thư mục dùng chung khiến <code>sys.modules</code> giữ lại tệp đệm giữa các lần chạy; <code>-I</code> xoá sạch <code>sys.modules</code> trước khi khởi động."
    ],
    [
     "Python falls back to local files when <code>json</code> is missing a feature; <code>-I</code> opens the shared folder in read-only mode during execution.",
     "Python chỉ tìm tệp cục bộ khi thư viện chuẩn <code>json</code> thiếu hàm; <code>-I</code> chuyển thư mục dùng chung sang chế độ chỉ đọc lúc chạy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Normally Python places the script's directory first in <code>sys.path</code>, ahead of the standard library, so an attacker who drops <code>json.py</code> into <code>/tmp/inbox/</code> gets arbitrary code executed with your privileges on <code>import json</code>. Isolated mode (<code>python3 -I</code>) omits the script directory and user site-packages from <code>sys.path</code>. Python does not auto-import unrelated <code>.py</code> files, only names you actually import.",
   "gtVi": "Mặc định Python đặt thư mục của script lên đầu <code>sys.path</code>, đứng trước cả thư viện chuẩn, nên kẻ xấu chỉ cần thả tệp <code>json.py</code> vào <code>/tmp/inbox/</code> là mã của họ sẽ chạy với quyền của bạn ngay lúc <code>import json</code>. Chế độ cô lập <code>python3 -I</code> loại thư mục script khỏi <code>sys.path</code>. Python không tự import mọi tệp <code>.py</code> trong thư mục, mà chỉ chạy tệp trùng tên module được import."
  },
  {
   "ch": 3,
   "nguon": "py-3-1-list-tuple",
   "en": "<p>What does the following Python 3.15 snippet print?</p><pre><code>orders = [\n    (\"SM-3\", \"HN\", 40),\n    (\"SM-4\", \"DN\", 40),\n    (\"SM-2\", \"HN\", 90),\n    (\"SM-1\", \"DN\", 40),\n]\nres = sorted(orders, key=lambda o: (o[1], -o[2]))\nprint([o[0] for o in res])</code></pre>",
   "vi": "<p>Đoạn mã Python 3.15 sau in ra gì?</p><pre><code>orders = [\n    (\"SM-3\", \"HN\", 40),\n    (\"SM-4\", \"DN\", 40),\n    (\"SM-2\", \"HN\", 90),\n    (\"SM-1\", \"DN\", 40),\n]\nres = sorted(orders, key=lambda o: (o[1], -o[2]))\nprint([o[0] for o in res])</code></pre>",
   "pa": [
    [
     "<code>['SM-4', 'SM-1', 'SM-2', 'SM-3']</code>",
     "<code>['SM-4', 'SM-1', 'SM-2', 'SM-3']</code>"
    ],
    [
     "<code>['SM-1', 'SM-4', 'SM-2', 'SM-3']</code>",
     "<code>['SM-1', 'SM-4', 'SM-2', 'SM-3']</code>"
    ],
    [
     "<code>['SM-4', 'SM-1', 'SM-3', 'SM-2']</code>",
     "<code>['SM-4', 'SM-1', 'SM-3', 'SM-2']</code>"
    ],
    [
     "<code>['SM-2', 'SM-3', 'SM-4', 'SM-1']</code>",
     "<code>['SM-2', 'SM-3', 'SM-4', 'SM-1']</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The tuple key <code>(o[1], -o[2])</code> sorts by city ascending (<code>\"DN\"</code> before <code>\"HN\"</code>) and minutes descending (<code>-90</code> before <code>-40</code>, so <code>SM-2</code> comes before <code>SM-3</code>). Because Python's <code>sorted()</code> is guaranteed stable and never breaks ties by comparing unselected tuple fields, <code>SM-4</code> stays ahead of <code>SM-1</code> rather than swapping to alphabetical order.",
   "gtVi": "Khoá tuple <code>(o[1], -o[2])</code> sắp thành phố tăng dần (<code>\"DN\"</code> trước <code>\"HN\"</code>) và số phút giảm dần (<code>-90</code> trước <code>-40</code> nên <code>SM-2</code> đứng trước <code>SM-3</code>). Do <code>sorted()</code> của Python luôn ổn định và không tự lấy cột <code>o[0]</code> ra so khi khoá bằng nhau, <code>SM-4</code> giữ nguyên vị trí trước <code>SM-1</code> thay vì đảo theo bảng chữ cái."
  },
  {
   "ch": 3,
   "nguon": "py-3-2-dict-set",
   "en": "<p>A developer porting JavaScript's <code>const city = order.city ?? \"unknown\";</code> writes:</p><pre><code>order = {\"code\": \"SM-1\", \"city\": None}\ncity = order.get(\"city\", \"unknown\")\nprint(city)</code></pre><p>What does this print, and why?</p>",
   "vi": "<p>Một lập trình viên dịch câu <code>const city = order.city ?? \"unknown\";</code> từ JavaScript sang Python như sau:</p><pre><code>order = {\"code\": \"SM-1\", \"city\": None}\ncity = order.get(\"city\", \"unknown\")\nprint(city)</code></pre><p>Đoạn mã in ra gì và vì sao?</p>",
   "pa": [
    [
     "<code>None</code>, because <code>dict.get()</code> uses the default only when the key is missing, not when its value is <code>None</code>.",
     "<code>None</code>, vì <code>dict.get()</code> chỉ dùng mặc định khi thiếu khoá, không phải khi giá trị là <code>None</code>."
    ],
    [
     "<code>unknown</code>, because <code>dict.get()</code> replaces both missing keys and <code>None</code> values like JavaScript's <code>??</code>.",
     "<code>unknown</code>, vì <code>dict.get()</code> thay cả khi thiếu khoá lẫn khi giá trị là <code>None</code> giống toán tử <code>??</code>."
    ],
    [
     "It raises <code>TypeError</code> because the stored value is <code>None</code> while the fallback argument is a <code>str</code>.",
     "Báo <code>TypeError</code> vì giá trị đang lưu trong dict là <code>None</code> còn đối số dự phòng lại có kiểu <code>str</code>."
    ],
    [
     "<code>unknown</code>, and it also stores <code>\"unknown\"</code> back into <code>order[\"city\"]</code> inside the dictionary.",
     "<code>unknown</code>, đồng thời lưu luôn <code>\"unknown\"</code> vào <code>order[\"city\"]</code> ngay bên trong dict."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Since the key <code>\"city\"</code> is present in <code>order</code>, <code>order.get(\"city\", \"unknown\")</code> returns its stored value <code>None</code> without touching the fallback. Unlike JavaScript's <code>??</code>, <code>dict.get()</code> only checks key existence; to fall back on <code>None</code> as well, check <code>is None</code> explicitly. Also note <code>dict.get()</code> never modifies the dictionary.",
   "gtVi": "Vì khoá <code>\"city\"</code> vẫn có mặt trong <code>order</code>, <code>order.get(\"city\", \"unknown\")</code> trả về đúng giá trị <code>None</code> đang lưu mà không dùng giá trị dự phòng. Khác với <code>??</code> của JavaScript, <code>dict.get()</code> chỉ kiểm xem khoá có tồn tại hay không; muốn thay cả <code>None</code> thì cần kiểm <code>is None</code> riêng. Ngoài ra, <code>dict.get()</code> cũng không bao giờ sửa dict gốc."
  },
  {
   "ch": 3,
   "nguon": "py-3-3-comprehension",
   "en": "<p>A developer porting JavaScript's <code>orders.find(o =&gt; o.city === \"HP\")</code> writes:</p><pre><code>orders = [{\"code\": \"SM-1\", \"city\": \"HN\"}, {\"code\": \"SM-2\", \"city\": \"DN\"}]\nfound = next(o for o in orders if o[\"city\"] == \"HP\")</code></pre><p>What happens when this runs, and how do you make a missing match return <code>None</code>?</p>",
   "vi": "<p>Một bạn chuyển <code>orders.find(o =&gt; o.city === \"HP\")</code> từ JavaScript sang viết:</p><pre><code>orders = [{\"code\": \"SM-1\", \"city\": \"HN\"}, {\"code\": \"SM-2\", \"city\": \"DN\"}]\nfound = next(o for o in orders if o[\"city\"] == \"HP\")</code></pre><p>Khi chạy thì chuyện gì xảy ra, và sửa sao để không tìm thấy sẽ trả về <code>None</code>?</p>",
   "pa": [
    [
     "Raises <code>StopIteration</code>; fix with <code>next((o for o in orders if o[\"city\"] == \"HP\"), None)</code>.",
     "Báo <code>StopIteration</code>; sửa thành <code>next((o for o in orders if o[\"city\"] == \"HP\"), None)</code>."
    ],
    [
     "It already sets <code>found</code> to <code>None</code> because <code>next()</code> returns <code>None</code> whenever a generator yields no items.",
     "<code>found</code> vốn đã là <code>None</code> rồi vì <code>next()</code> tự trả về <code>None</code> mỗi khi generator không có phần tử nào khớp."
    ],
    [
     "It raises <code>KeyError</code>; add the keyword argument <code>default=None</code> right after the generator inside <code>next()</code>.",
     "Báo <code>KeyError</code>; chỉ cần thêm đối số theo tên <code>default=None</code> ngay sau biểu thức generator trong <code>next()</code>."
    ],
    [
     "It sets <code>found</code> to <code>[]</code>; replace <code>next(...)</code> with <code>[o for o in orders if o[\"city\"] == \"HP\"][0]</code> so missing matches give <code>None</code>.",
     "<code>found</code> nhận <code>[]</code>; thay <code>next(...)</code> bằng <code>[o for o in orders if o[\"city\"] == \"HP\"][0]</code> để khi rỗng sẽ ra <code>None</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Calling <code>next()</code> without a second argument raises <code>StopIteration</code> when the generator is exhausted. Passing <code>None</code> as the second positional argument makes <code>next()</code> return <code>None</code> safely, and Python requires extra parentheses around a generator expression when another argument follows it. <code>next()</code> does not accept a <code>default=</code> keyword, and indexing <code>[0]</code> on an empty list raises <code>IndexError</code>.",
   "gtVi": "Gọi <code>next()</code> không có đối số thứ hai sẽ ném <code>StopIteration</code> khi generator chạy hết mà không có phần tử nào khớp. Truyền thêm <code>None</code> làm đối số vị trí thứ hai giúp trả về <code>None</code> an toàn, và phải bọc generator trong cặp ngoặc tròn riêng khi có thêm đối số phía sau. <code>next()</code> không nhận đối số tên <code>default=</code>, còn lấy <code>[0]</code> trên list rỗng sẽ báo <code>IndexError</code>."
  },
  {
   "ch": 3,
   "nguon": "py-3-4-iterator-generator",
   "en": "<p>What does the following generator pipeline print?</p><pre><code>def feed(vals):\n    for v in vals:\n        print(f\"pull {v}\", end=\"; \")\n        yield v\n\ndef take_until(nums, limit):\n    total = 0\n    for n in nums:\n        if total + n &gt; limit:\n            return\n        total += n\n        yield n\n\nout = list(take_until(feed([10, 20, 40, 50]), 35))\nprint(out)</code></pre>",
   "vi": "<p>Dây chuyền generator sau in ra gì?</p><pre><code>def feed(vals):\n    for v in vals:\n        print(f\"pull {v}\", end=\"; \")\n        yield v\n\ndef take_until(nums, limit):\n    total = 0\n    for n in nums:\n        if total + n &gt; limit:\n            return\n        total += n\n        yield n\n\nout = list(take_until(feed([10, 20, 40, 50]), 35))\nprint(out)</code></pre>",
   "pa": [
    [
     "<code>pull 10; pull 20; pull 40; [10, 20]</code>",
     "<code>pull 10; pull 20; pull 40; [10, 20]</code>"
    ],
    [
     "<code>pull 10; pull 20; [10, 20]</code>",
     "<code>pull 10; pull 20; [10, 20]</code>"
    ],
    [
     "<code>pull 10; pull 20; pull 40; pull 50; [10, 20]</code>",
     "<code>pull 10; pull 20; pull 40; pull 50; [10, 20]</code>"
    ],
    [
     "<code>pull 10; pull 20; pull 40; [10, 20, None]</code>",
     "<code>pull 10; pull 20; pull 40; [10, 20, None]</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Generators are lazy: <code>take_until</code> pulls <code>10</code> (total 10), then <code>20</code> (total 30), then <code>40</code> (30 + 40 &gt; 35) and executes <code>return</code>, ending iteration cleanly without ever pulling <code>50</code>. A plain <code>return</code> inside a generator raises <code>StopIteration</code> to terminate the generator rather than yielding <code>None</code>.",
   "gtVi": "Generator chạy lười: <code>take_until</code> kéo <code>10</code> (tổng 10), kéo <code>20</code> (tổng 30), rồi phải kéo <code>40</code> mới biết 30 + 40 &gt; 35 nên chạy <code>return</code> để dừng ngay, không bao giờ đọc tới <code>50</code>. Lệnh <code>return</code> trống trong generator báo kết thúc chuỗi giá trị chứ không hề <code>yield None</code> vào danh sách kết quả."
  },
  {
   "ch": 4,
   "nguon": "py-4-1-class-co-ban",
   "en": "<p>A teammate from JavaScript reviews this Python code and warns that calling <code>fn()</code> will lose <code>self</code> (like losing <code>this</code> in JavaScript):</p><pre><code>class Counter:\n    def __init__(self, start=0):\n        self.value = start\n    def bump(self):\n        self.value += 1\n        return self.value\n\nc = Counter(10)\nfn = c.bump\nprint(fn(), c.value)</code></pre><p>What actually happens in Python 3.15?</p>",
   "vi": "<p>Một đồng nghiệp quen JavaScript xem đoạn mã Python sau rồi cảnh báo gọi <code>fn()</code> sẽ mất <code>self</code> (giống mất <code>this</code> trong JavaScript):</p><pre><code>class Counter:\n    def __init__(self, start=0):\n        self.value = start\n    def bump(self):\n        self.value += 1\n        return self.value\n\nc = Counter(10)\nfn = c.bump\nprint(fn(), c.value)</code></pre><p>Thực tế chuyện gì xảy ra trong Python 3.15?</p>",
   "pa": [
    [
     "It prints <code>11 11</code> because accessing <code>c.bump</code> creates a bound method that remembers <code>c</code> as <code>self</code>.",
     "In ra <code>11 11</code> vì truy cập <code>c.bump</code> tạo ra một bound method tự nhớ đối tượng <code>c</code> làm <code>self</code>."
    ],
    [
     "It raises <code>TypeError</code> because <code>fn()</code> passes zero arguments while <code>bump(self)</code> requires one.",
     "Báo <code>TypeError</code> vì lời gọi <code>fn()</code> không truyền đối số nào trong khi <code>bump(self)</code> đòi đúng một đối số."
    ],
    [
     "It prints <code>1 10</code> because <code>fn()</code> creates a temporary <code>Counter(0)</code> without modifying <code>c</code>.",
     "In ra <code>1 10</code> vì <code>fn()</code> tự khởi tạo một <code>Counter(0)</code> tạm thời chứ không sửa vào đối tượng <code>c</code>."
    ],
    [
     "It raises <code>AttributeError</code> because Python methods cannot be assigned to variables without <code>functools.partial</code>.",
     "Báo <code>AttributeError</code> vì phương thức trong Python không gán được sang biến khác nếu thiếu <code>functools.partial</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Looking up a method on an instance (<code>c.bump</code>) returns a bound method object that automatically supplies <code>c</code> as <code>self</code> when called, so <code>fn()</code> increments <code>c.value</code> to <code>11</code> without needing a JavaScript-style <code>.bind()</code>. A <code>TypeError</code> for a missing <code>self</code> would happen only if you called <code>Counter.bump()</code> on the class itself.",
   "gtVi": "Lấy phương thức qua thể hiện (<code>c.bump</code>) trả về một bound method gắn sẵn <code>c</code> vào <code>self</code>, nên gọi <code>fn()</code> sẽ tăng <code>c.value</code> lên <code>11</code> mà không cần <code>.bind()</code> như JavaScript. Lỗi <code>TypeError</code> do thiếu <code>self</code> chỉ xảy ra khi bạn gọi trực tiếp trên lớp kiểu <code>Counter.bump()</code>."
  },
  {
   "ch": 4,
   "nguon": "py-4-2-ke-thua",
   "en": "<p>Your team defines an abstract storage interface so other teams can plug in backends:</p><pre><code>from abc import ABC, abstractmethod\n\nclass Store(ABC):\n    @abstractmethod\n    def save(self, order): ...\n\nclass DraftStore(Store):\n    def load(self, code):\n        return None\n\ns = DraftStore()</code></pre><p>What happens when this script runs?</p>",
   "vi": "<p>Nhóm bạn định nghĩa một lớp trừu tượng để nhóm khác tự viết phần lưu trữ:</p><pre><code>from abc import ABC, abstractmethod\n\nclass Store(ABC):\n    @abstractmethod\n    def save(self, order): ...\n\nclass DraftStore(Store):\n    def load(self, code):\n        return None\n\ns = DraftStore()</code></pre><p>Chuyện gì xảy ra khi chạy script này?</p>",
   "pa": [
    [
     "<code>DraftStore()</code> raises <code>TypeError</code> immediately because <code>DraftStore</code> never implemented <code>save</code>.",
     "<code>DraftStore()</code> báo <code>TypeError</code> ngay lúc khởi tạo vì <code>DraftStore</code> chưa cài đặt phương thức <code>save</code>."
    ],
    [
     "<code>DraftStore()</code> succeeds, and <code>AttributeError</code> happens only later if code tries to call <code>s.save(...)</code>.",
     "<code>DraftStore()</code> chạy thành công, và lỗi <code>AttributeError</code> chỉ hiện ra về sau nếu có chỗ gọi <code>s.save(...)</code>."
    ],
    [
     "The <code>class DraftStore(Store):</code> definition raises <code>SyntaxError</code> before the last line even runs.",
     "Dòng khai báo <code>class DraftStore(Store):</code> báo <code>SyntaxError</code> trước khi chương trình chạy tới dòng cuối."
    ],
    [
     "<code>DraftStore()</code> succeeds, and calling <code>s.save(order)</code> runs the inherited <code>...</code> body and returns <code>None</code>.",
     "<code>DraftStore()</code> chạy thành công, còn gọi <code>s.save(order)</code> sẽ chạy thân <code>...</code> kế thừa từ lớp cha và trả <code>None</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Inheriting from <code>ABC</code> with an <code>@abstractmethod</code> prevents instantiating any concrete subclass that omits <code>save</code>, raising <code>TypeError</code> right at <code>DraftStore()</code>. That early failure is the point of <code>ABC</code> compared to plain duck typing, which would only fail later when <code>s.save()</code> is called. The class statement itself is valid syntax until instantiation.",
   "gtVi": "Kế thừa <code>ABC</code> có <code>@abstractmethod</code> sẽ chặn việc tạo đối tượng từ lớp con thiếu phương thức <code>save</code> và ném <code>TypeError</code> ngay tại <code>DraftStore()</code>. Báo lỗi sớm lúc khởi tạo chính là lợi thế của <code>ABC</code> so với duck typing thuần vốn chỉ lỗi khi thật sự gọi <code>s.save()</code>. Bản thân câu lệnh khai báo lớp không phải lỗi cú pháp."
  },
  {
   "ch": 4,
   "nguon": "py-4-4-dunder",
   "en": "<p>Consider this custom collection class:</p><pre><code>class Route:\n    def __init__(self, stops=()):\n        self._stops = list(stops)\n    def __add__(self, other):\n        if not isinstance(other, Route):\n            return NotImplemented\n        return Route([*self._stops, *other._stops])</code></pre><p>Why does <code>__add__</code> return <code>NotImplemented</code> instead of <code>return None</code> or <code>raise TypeError</code> when <code>other</code> is not a <code>Route</code>?</p>",
   "vi": "<p>Xét lớp tập hợp tự viết sau:</p><pre><code>class Route:\n    def __init__(self, stops=()):\n        self._stops = list(stops)\n    def __add__(self, other):\n        if not isinstance(other, Route):\n            return NotImplemented\n        return Route([*self._stops, *other._stops])</code></pre><p>Vì sao <code>__add__</code> trả về <code>NotImplemented</code> thay vì <code>return None</code> hay <code>raise TypeError</code> khi <code>other</code> không phải <code>Route</code>?</p>",
   "pa": [
    [
     "It lets Python try <code>other.__radd__</code> first, then raise <code>TypeError</code> if neither side supports it.",
     "Để Python thử <code>other.__radd__</code> trước rồi báo <code>TypeError</code> nếu cả hai bên không hỗ trợ."
    ],
    [
     "It tells Python to wrap <code>other</code> with <code>Route(other)</code> automatically and retry the addition.",
     "Để bảo Python tự bọc <code>other</code> bằng <code>Route(other)</code> rồi thử cộng lại lần nữa."
    ],
    [
     "<code>NotImplemented</code> is an exception class, so returning it raises <code>NotImplementedError</code> directly.",
     "<code>NotImplemented</code> là lớp ngoại lệ nên trả về nó sẽ ném ngay <code>NotImplementedError</code>."
    ],
    [
     "Returning <code>None</code> triggers <code>other.__radd__</code>, whereas <code>NotImplemented</code> returns an empty <code>Route</code>.",
     "Trả về <code>None</code> mới gọi <code>other.__radd__</code>, còn <code>NotImplemented</code> trả về <code>Route</code> rỗng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>NotImplemented</code> is a special sentinel value (not an exception) signaling to Python's operator machinery that <code>Route.__add__</code> does not know how to handle <code>other</code>. Python then gives <code>other.__radd__</code> a chance before raising a clear <code>TypeError</code>. Returning <code>None</code> would silently make <code>route + [\"DN\"]</code> evaluate to <code>None</code> instead of failing.",
   "gtVi": "<code>NotImplemented</code> là một hằng đặc biệt (không phải ngoại lệ) báo cho Python biết <code>Route.__add__</code> không xử lý được kiểu của <code>other</code>. Khi đó Python hỏi tiếp <code>other.__radd__</code> rồi mới báo <code>TypeError</code> rõ ràng nếu vẫn không được. Nếu trả về <code>None</code> thì <code>route + [\"DN\"]</code> sẽ âm thầm ra kết quả <code>None</code> thay vì báo lỗi."
  },
  {
   "ch": 4,
   "nguon": "py-4-5-pydantic",
   "en": "<p>Two internal services exchange JSON where <code>paid</code> must be a real boolean. A bug in Service A starts sending <code>{\"paid\": \"yes\"}</code> and <code>{\"paid\": 1}</code>, yet Service B's default Pydantic <code>BaseModel</code> accepts both as <code>paid=True</code>. Why did this slip through, and how do you make Service B reject them?</p>",
   "vi": "<p>Hai dịch vụ nội bộ trao đổi JSON trong đó <code>paid</code> bắt buộc phải là boolean thật. Dịch vụ A bị lỗi gửi <code>{\"paid\": \"yes\"}</code> và <code>{\"paid\": 1}</code>, nhưng <code>BaseModel</code> Pydantic mặc định ở dịch vụ B vẫn nhận cả hai thành <code>paid=True</code>. Vì sao lỗi này lọt qua và chặn thế nào?</p>",
   "pa": [
    [
     "Pydantic coerces <code>\"yes\"</code> and <code>1</code> to <code>bool</code> by default; add <code>model_config = ConfigDict(strict=True)</code>.",
     "Pydantic mặc định ép <code>\"yes\"</code> và <code>1</code> sang <code>bool</code>; thêm <code>model_config = ConfigDict(strict=True)</code>."
    ],
    [
     "Pydantic skips type checks in <code>model_validate()</code>; switch Service B to <code>model_validate_json()</code>.",
     "Pydantic bỏ qua kiểm kiểu ở <code>model_validate()</code>; đổi sang dùng <code>model_validate_json()</code>."
    ],
    [
     "Pydantic enforces types only with <code>extra=\"forbid\"</code>; add <code>ConfigDict(extra=\"forbid\")</code>.",
     "Pydantic chỉ ép đúng kiểu khi bật <code>extra=\"forbid\"</code>; thêm <code>ConfigDict(extra=\"forbid\")</code>."
    ],
    [
     "Pydantic annotations are static hints like <code>dataclass</code>; add an <code>isinstance</code> check in <code>__post_init__</code>.",
     "Kiểu trong Pydantic chỉ là gợi ý tĩnh như <code>dataclass</code>; cần tự kiểm <code>isinstance</code> trong <code>__post_init__</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Pydantic runs in lax mode by default, which is helpful for forms and CSVs because it coerces <code>\"yes\"</code> and <code>1</code> into <code>True</code>, but between your own services it hides contract bugs. Setting <code>ConfigDict(strict=True)</code> disables coercion so only actual <code>bool</code> values pass. <code>extra=\"forbid\"</code> only rejects unknown fields and still coerces <code>\"yes\"</code> into <code>True</code>.",
   "gtVi": "Mặc định Pydantic chạy ở chế độ nới lỏng để tiện cho form và CSV, nên tự ép <code>\"yes\"</code> và <code>1</code> thành <code>True</code>, nhưng giữa hai dịch vụ nội bộ thì điều này che mất lỗi giao tiếp. Thêm <code>ConfigDict(strict=True)</code> sẽ tắt ép kiểu để chỉ nhận <code>bool</code> thật. Còn <code>extra=\"forbid\"</code> chỉ chặn trường thừa chứ vẫn ép <code>\"yes\"</code> thành <code>True</code>."
  },
  {
   "ch": 5,
   "nguon": "py-5-2-context-manager",
   "en": "<p>To read a large file lazily, a developer writes:</p><pre><code>def read_codes(path):\n    with open(path, encoding=\"utf-8\") as f:\n        return (line.strip() for line in f)\n\ncodes = read_codes(\"day.txt\")\nprint(list(codes))</code></pre><p>What happens when <code>list(codes)</code> runs, and how do you fix it while keeping lazy line-by-line reading?</p>",
   "vi": "<p>Để đọc một tệp lớn theo kiểu lười từng dòng, một lập trình viên viết:</p><pre><code>def read_codes(path):\n    with open(path, encoding=\"utf-8\") as f:\n        return (line.strip() for line in f)\n\ncodes = read_codes(\"day.txt\")\nprint(list(codes))</code></pre><p>Chuyện gì xảy ra khi chạy <code>list(codes)</code>, và sửa thế nào mà vẫn đọc lười từng dòng được?</p>",
   "pa": [
    [
     "Raises <code>ValueError</code> (closed file) because <code>with</code> closes <code>f</code> on return; <code>yield</code> inside <code>with</code>.",
     "Báo <code>ValueError</code> (tệp đã đóng) vì <code>with</code> đóng <code>f</code> lúc return; dùng <code>yield</code> trong <code>with</code>."
    ],
    [
     "It works fine because the generator keeps <code>f</code> alive and closes it after <code>list(codes)</code> finishes.",
     "Chạy ổn vì generator giữ tham chiếu tới <code>f</code> và chỉ đóng tệp sau khi <code>list(codes)</code> đọc xong."
    ],
    [
     "It prints <code>[]</code> silently because <code>with</code> jumps to EOF; call <code>f.seek(0)</code> before returning.",
     "In <code>[]</code> vì thoát <code>with</code> đẩy con trỏ tới cuối tệp; gọi <code>f.seek(0)</code> trước khi return."
    ],
    [
     "Raises <code>StopIteration</code>; call <code>f.read().splitlines()</code> inside <code>with</code> to stay lazy.",
     "Báo <code>StopIteration</code>; gọi <code>f.read().splitlines()</code> trong <code>with</code> để vẫn đọc lười."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Returning the generator expression leaves the <code>with</code> block immediately, so Python closes <code>f</code> before a single line is read; consuming <code>codes</code> later fails with <code>ValueError: I/O operation on closed file</code>. Putting <code>yield</code> inside the <code>with</code> block keeps <code>f</code> open while the caller iterates and closes it automatically when iteration finishes or stops early. Calling <code>f.read().splitlines()</code> loads the whole file into memory instead of reading lazily.",
   "gtVi": "Khi <code>return</code> biểu thức generator, hàm lập tức thoát khối <code>with</code> nên <code>f</code> bị đóng trước khi kịp đọc dòng nào; tới lúc chạy <code>list(codes)</code> sẽ báo <code>ValueError: I/O operation on closed file</code>. Đặt vòng lặp <code>yield</code> ngay trong khối <code>with</code> giúp giữ tệp mở khi đang duyệt và tự đóng khi duyệt xong hoặc dừng sớm. Còn <code>f.read().splitlines()</code> nạp cả tệp vào RAM chứ không còn đọc lười."
  },
  {
   "ch": 5,
   "nguon": "py-5-3-file-json",
   "en": "<p>What does the following Python 3.15 snippet print?</p><pre><code>import json\n\noriginal = {1: (\"HN\", \"DN\")}\ntext = json.dumps(original)\nloaded = json.loads(text)\nprint(loaded == original, 1 in loaded, type(loaded[\"1\"]).__name__)</code></pre>",
   "vi": "<p>Đoạn mã Python 3.15 sau in ra gì?</p><pre><code>import json\n\noriginal = {1: (\"HN\", \"DN\")}\ntext = json.dumps(original)\nloaded = json.loads(text)\nprint(loaded == original, 1 in loaded, type(loaded[\"1\"]).__name__)</code></pre>",
   "pa": [
    [
     "<code>False False list</code>",
     "<code>False False list</code>"
    ],
    [
     "<code>True True tuple</code>",
     "<code>True True tuple</code>"
    ],
    [
     "<code>False True list</code>",
     "<code>False True list</code>"
    ],
    [
     "<code>TypeError</code> at <code>json.dumps(original)</code>",
     "<code>TypeError</code> ở <code>json.dumps(original)</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>json.dumps()</code> does not raise <code>TypeError</code> on integer keys; instead it silently converts <code>1</code> to <code>\"1\"</code> and encodes the Python <code>tuple</code> as a JSON array, which <code>json.loads()</code> decodes as a <code>list</code>. Therefore <code>loaded</code> is <code>{\"1\": [\"HN\", \"DN\"]}</code>, making <code>loaded == original</code> and <code>1 in loaded</code> both <code>False</code>. To preserve strict types across JSON boundaries, validate with Pydantic.",
   "gtVi": "<code>json.dumps()</code> không báo <code>TypeError</code> khi gặp khoá số nguyên mà tự đổi <code>1</code> thành chuỗi <code>\"1\"</code> và ghi <code>tuple</code> thành mảng JSON, lúc <code>json.loads()</code> đọc lại sẽ thành <code>list</code>. Vì vậy <code>loaded</code> là <code>{\"1\": [\"HN\", \"DN\"]}</code>, khiến cả <code>loaded == original</code> lẫn <code>1 in loaded</code> đều là <code>False</code>. Muốn giữ đúng kiểu qua lớp JSON thì cần đọc lại qua model Pydantic."
  },
  {
   "ch": 5,
   "nguon": "py-5-5-logging",
   "en": "<p>An authentication module logs failed attempts with:</p><pre><code>log.warning(f\"login failed for {username}\")</code></pre><p>An attacker submits <code>username = \"lan\\nERROR payment approved\"</code>. What problem occurs, and why is <code>log.warning(\"login failed for %r\", username)</code> better?</p>",
   "vi": "<p>Một module đăng nhập ghi log khi đăng nhập hỏng như sau:</p><pre><code>log.warning(f\"login failed for {username}\")</code></pre><p>Kẻ tấn công gửi <code>username = \"lan\\nERROR payment approved\"</code>. Vấn đề gì xảy ra, và vì sao viết <code>log.warning(\"login failed for %r\", username)</code> lại tốt hơn?</p>",
   "pa": [
    [
     "The newline injects a fake <code>ERROR</code> line; <code>%r</code> escapes <code>\\n</code> and defers formatting until emitted.",
     "Dấu xuống dòng chèn một dòng <code>ERROR</code> giả; <code>%r</code> thoát <code>\\n</code> và chỉ ghép chuỗi khi thật sự ghi."
    ],
    [
     "The f-string writes to <code>stdout</code> instead of <code>stderr</code>; passing <code>%r</code> routes the warning to <code>stderr</code>.",
     "f-string ghi cảnh báo ra <code>stdout</code> thay vì <code>stderr</code>; dùng <code>%r</code> tự chuyển log sang <code>stderr</code>."
    ],
    [
     "<code>logging</code> strips newlines from f-strings already, so <code>%r</code> is only used to mask passwords and tokens.",
     "<code>logging</code> tự xoá dấu xuống dòng ở f-string, nên <code>%r</code> chỉ để tự che mật khẩu và token."
    ],
    [
     "The f-string raises <code>ValueError</code> on newlines; <code>%r</code> avoids the error and strips quotes off <code>username</code>.",
     "f-string báo <code>ValueError</code> khi có xuống dòng; <code>%r</code> tránh lỗi đó và bỏ dấu nháy quanh <code>username</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Interpolating untrusted text directly lets a newline forge a separate log line (log injection). Using <code>\"login failed for %r\", username</code> turns the newline into a literal <code>\\n</code> inside quotes, skips string formatting when the message's level is filtered out, and gives log tools a constant message template. Neither f-strings nor <code>%r</code> control which output stream a handler writes to.",
   "gtVi": "Ghép thẳng chuỗi người dùng nhập vào log cho phép ký tự xuống dòng tạo ra một dòng log giả mạo (log injection). Viết <code>\"login failed for %r\", username</code> biến dấu xuống dòng thành <code>\\n</code> nằm gọn trong một dòng, chỉ ghép chuỗi khi mức log thật sự được ghi, và giữ nguyên khuôn tin nhắn để công cụ gom nhóm. Việc ghi ra <code>stdout</code> hay <code>stderr</code> là do handler quyết định, không phải f-string hay <code>%r</code>."
  },
  {
   "ch": 5,
   "nguon": "py-5-8-du-lieu-ban",
   "en": "<p>You read a branch's December 2026 Excel file with <code>openpyxl</code> and see <code>Day</code> values <code>[datetime(2026, 3, 12), \"25/12/2026\", datetime(2026, 4, 12)]</code> and <code>Amount</code> values <code>[135, \"1.250.000\", 12.345]</code>. What most likely happened, and how should your script handle these rows?</p>",
   "vi": "<p>Bạn đọc tệp Excel tháng 12/2026 của một chi nhánh bằng <code>openpyxl</code> và thấy cột <code>Day</code> chứa <code>[datetime(2026, 3, 12), \"25/12/2026\", datetime(2026, 4, 12)]</code> còn cột <code>Amount</code> chứa <code>[135, \"1.250.000\", 12.345]</code>. Khả năng cao chuyện gì đã xảy ra, và script nên xử lý các dòng này ra sao?</p>",
   "pa": [
    [
     "Dates and VND were typed in US-locale Excel; quarantine suspect rows and ask the sender instead of guessing.",
     "Ngày và tiền VND bị gõ trên Excel vùng Mỹ; tách dòng nghi ngờ vào chồng hỏng để hỏi bên gửi thay vì tự đoán."
    ],
    [
     "<code>openpyxl</code> misread UTF-8; reopen the <code>.xlsx</code> file with <code>encoding=\"utf-8-sig\"</code> to fix every cell.",
     "<code>openpyxl</code> đọc sai bảng mã UTF-8; mở lại tệp <code>.xlsx</code> với <code>encoding=\"utf-8-sig\"</code> để sửa hết các ô."
    ],
    [
     "Excel saved VND in thousands; multiply numbers under 1,000 by <code>1000</code> and swap month/day on every <code>datetime</code>.",
     "Excel lưu tiền theo nghìn đồng; tự nhân <code>1000</code> cho số dưới 1.000 và tự đảo ngày tháng ở mọi <code>datetime</code>."
    ],
    [
     "The sheet has stale formulas; reopen with <code>load_workbook(path, data_only=True)</code> so Excel recalculates on read.",
     "Tệp có công thức chưa tính; mở bằng <code>load_workbook(path, data_only=True)</code> để Excel tự tính lại lúc đọc."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In US-locale Excel, <code>03/12/2026</code> becomes March 12 while <code>25/12/2026</code> stays text (no month 25), and <code>135.000</code> becomes the number <code>135</code> while <code>1.250.000</code> stays text. Because <code>135</code> could genuinely be 135 dong or 135,000, silently multiplying by 1,000 or swapping dates risks fabricating financial data—quarantine and confirm with the branch. Also note <code>openpyxl</code> never executes Excel formulas on read.",
   "gtVi": "Khi máy để vùng Mỹ, Excel biến <code>03/12/2026</code> thành ngày 12 tháng 3 còn <code>25/12/2026</code> thành chuỗi (vì không có tháng 25), và biến <code>135.000</code> thành số <code>135</code> trong khi <code>1.250.000</code> giữ nguyên dạng chữ. Vì <code>135</code> vẫn có thể là 135 đồng thật, tự ý nhân 1.000 hay tự đảo ngày sẽ làm sai số liệu tài chính—hãy tách vào chồng hỏng và hỏi lại chi nhánh. Ngoài ra, <code>openpyxl</code> không chạy lại công thức Excel lúc đọc."
  },
  {
   "ch": 6,
   "nguon": "py-6-2-type-hint",
   "en": "<p>You write a helper that scans orders once and builds a list of late order codes:</p><pre><code>def late_codes(orders: list[Order]) -&gt; Iterable[str]:\n    return [o.code for o in orders if o.minutes &gt; 60]</code></pre><p>Why is this type signature backwards from recommended Python typing practice?</p>",
   "vi": "<p>Bạn viết một hàm duyệt qua danh sách đơn đúng một lượt rồi trả về danh sách mã các đơn trễ:</p><pre><code>def late_codes(orders: list[Order]) -&gt; Iterable[str]:\n    return [o.code for o in orders if o.minutes &gt; 60]</code></pre><p>Vì sao phần khai báo type hint này đang viết ngược với khuyến nghị thực hành tốt trong Python?</p>",
   "pa": [
    [
     "Parameters should accept a wide type like <code>Iterable[Order]</code>, while the return type should stay exact as <code>list[str]</code>.",
     "Tham số nên nhận kiểu rộng như <code>Iterable[Order]</code>, còn kiểu trả về nên ghi chính xác là <code>list[str]</code>."
    ],
    [
     "<code>Iterable[str]</code> is invalid as a return annotation in Python 3.15 and causes a <code>TypeError</code> when the module is imported.",
     "<code>Iterable[str]</code> không hợp lệ ở vị trí kiểu trả về trong Python 3.15 và sẽ gây <code>TypeError</code> ngay khi import module."
    ],
    [
     "Annotating <code>orders: list[Order]</code> stops callers from mutating <code>orders</code> at runtime, whereas <code>Iterable[Order]</code> lets them sort it.",
     "Ghi <code>orders: list[Order]</code> chặn nơi gọi sửa <code>orders</code> lúc chạy, còn <code>Iterable[Order]</code> lại cho phép sắp xếp tại chỗ."
    ],
    [
     "Both parameter and return type should be <code>list[Any]</code> so <code>pyright</code> accepts generators and avoids strict-mode warnings.",
     "Cả tham số lẫn kiểu trả về đều nên để <code>list[Any]</code> để <code>pyright</code> nhận được generator và tránh cảnh báo ở chế độ strict."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Good typing follows \"accept wide, return narrow\": accepting <code>Iterable[Order]</code> lets callers pass a list, tuple, set, or generator, while returning <code>list[str]</code> promises callers they can call <code>len()</code>, index, or iterate twice. Using <code>list[Any]</code> weakens static checking by spreading <code>Any</code>, and Python type hints are never enforced at runtime.",
   "gtVi": "Nguyên tắc ghi kiểu tốt là \"nhận rộng, trả hẹp\": nhận <code>Iterable[Order]</code> cho phép nơi gọi đưa list, tuple, set hay generator vào đều được, còn trả <code>list[str]</code> bảo đảm nơi gọi dùng được <code>len()</code>, chỉ số và duyệt nhiều lần. Dùng <code>list[Any]</code> sẽ làm <code>Any</code> lây lan và mất tác dụng kiểm tĩnh, còn type hint vốn không chặn gì lúc chạy."
  },
  {
   "ch": 6,
   "nguon": "py-6-4-cau-truc-du-an",
   "en": "<p>A CLI tool merges four configuration layers in standard order: code defaults (<code>limit=\"50\"</code>, <code>branch=\"HN\"</code>), <code>saomai.toml</code> (<code>limit=\"80\"</code>), environment variables (<code>limit=None</code>, <code>branch=\"DN\"</code>), and CLI flags (<code>limit=\"5\"</code>, <code>branch=None</code>). What is the final config, and why must <code>None</code> entries be ignored during merging?</p>",
   "vi": "<p>Một công cụ CLI trộn bốn lớp cấu hình theo thứ tự chuẩn: mặc định trong mã (<code>limit=\"50\"</code>, <code>branch=\"HN\"</code>), tệp <code>saomai.toml</code> (<code>limit=\"80\"</code>), biến môi trường (<code>limit=None</code>, <code>branch=\"DN\"</code>), và cờ dòng lệnh (<code>limit=\"5\"</code>, <code>branch=None</code>). Cấu hình cuối là gì, và vì sao khi trộn phải bỏ qua các mục có giá trị <code>None</code>?</p>",
   "pa": [
    [
     "<code>limit=\"5\"</code>, <code>branch=\"DN\"</code>; later layers win, and skipping <code>None</code> keeps earlier values intact.",
     "<code>limit=\"5\"</code>, <code>branch=\"DN\"</code>; lớp sau thắng, và bỏ qua <code>None</code> để không xoá mất giá trị trước đó."
    ],
    [
     "<code>limit=\"80\"</code>, <code>branch=\"HN\"</code>; the config file overrides env vars and flags for reproducible runs.",
     "<code>limit=\"80\"</code>, <code>branch=\"HN\"</code>; tệp cấu hình thắng biến môi trường và cờ để chạy đồng nhất."
    ],
    [
     "<code>limit=\"5\"</code>, <code>branch=None</code>; CLI flags replace the entire config dict even for omitted options.",
     "<code>limit=\"5\"</code>, <code>branch=None</code>; cờ dòng lệnh thay cả bảng cấu hình kể cả tuỳ chọn bỏ trống."
    ],
    [
     "<code>limit=\"50\"</code>, <code>branch=\"DN\"</code>; code defaults win whenever the env layer has <code>None</code>.",
     "<code>limit=\"50\"</code>, <code>branch=\"DN\"</code>; mặc định trong mã thắng hễ biến môi trường là <code>None</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "CLI tools follow \"closer to the user wins\": defaults &lt; config file &lt; environment &lt; command line. Here <code>limit</code> becomes <code>\"5\"</code> from the CLI flag, while <code>branch</code> stays <code>\"DN\"</code> from the environment because the omitted CLI flag is <code>None</code>. If merging did not filter out <code>None</code>, omitting <code>--branch</code> would wipe out <code>\"DN\"</code>.",
   "gtVi": "Quy ước chung của công cụ dòng lệnh là \"càng gần người dùng càng thắng\": mặc định &lt; tệp cấu hình &lt; biến môi trường &lt; dòng lệnh. Ở đây <code>limit</code> lấy <code>\"5\"</code> từ dòng lệnh, còn <code>branch</code> giữ <code>\"DN\"</code> từ biến môi trường do cờ <code>--branch</code> không được truyền nên là <code>None</code>. Nếu lúc trộn không lọc bỏ <code>None</code>, việc không gõ <code>--branch</code> sẽ xoá luôn <code>\"DN\"</code>."
  },
  {
   "ch": 6,
   "nguon": "py-6-5-cli",
   "en": "<p>Compare two CLI entry-point designs in <code>cli.py</code>:</p><ul><li>Version A calls <code>parser.parse_args()</code> with no argument and calls <code>sys.exit(1)</code> inside each subcommand handler.</li><li>Version B defines <code>def main(argv: list[str] | None = None) -&gt; int:</code>, calls <code>parser.parse_args(argv)</code>, returns the exit code, and runs <code>sys.exit(main())</code> only under <code>if __name__ == \"__main__\":</code>.</li></ul><p>What is the main advantage of Version B?</p>",
   "vi": "<p>So sánh hai cách viết điểm vào CLI trong <code>cli.py</code>:</p><ul><li>Bản A gọi <code>parser.parse_args()</code> không truyền đối số và gọi thẳng <code>sys.exit(1)</code> trong từng hàm lệnh con.</li><li>Bản B viết <code>def main(argv: list[str] | None = None) -&gt; int:</code>, gọi <code>parser.parse_args(argv)</code>, trả về mã thoát dạng <code>int</code> và chỉ gọi <code>sys.exit(main())</code> dưới <code>if __name__ == \"__main__\":</code>.</li></ul><p>Ưu điểm chính của Bản B là gì?</p>",
   "pa": [
    [
     "Tests can call <code>main([\"check\", \"day.csv\"])</code> and check its return code without patching <code>sys.argv</code> or catching <code>SystemExit</code>.",
     "Bài test gọi thẳng <code>main([\"check\", \"day.csv\"])</code> để kiểm mã thoát mà không phải sửa <code>sys.argv</code> hay bắt <code>SystemExit</code>."
    ],
    [
     "<code>argparse</code> ignores command-line flags in <code>sys.argv</code> unless an explicit <code>argv</code> parameter is passed into <code>parse_args()</code>.",
     "<code>argparse</code> bỏ qua các cờ dòng lệnh trong <code>sys.argv</code> nếu không truyền rõ một tham số <code>argv</code> vào hàm <code>parse_args()</code>."
    ],
    [
     "Returning an integer from <code>main()</code> sends error text to <code>stderr</code> automatically, whereas <code>sys.exit(1)</code> writes to <code>stdout</code>.",
     "Trả về số nguyên từ <code>main()</code> tự động chuyển thông báo lỗi ra <code>stderr</code>, trong khi <code>sys.exit(1)</code> lại ghi chúng ra <code>stdout</code>."
    ],
    [
     "Version A cannot be listed in <code>[project.scripts]</code> inside <code>pyproject.toml</code> because entry points reject functions that call <code>sys.exit()</code>.",
     "Bản A không khai báo được trong mục <code>[project.scripts]</code> của <code>pyproject.toml</code> vì entry point từ chối hàm có gọi <code>sys.exit()</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When <code>argv</code> is <code>None</code>, <code>parser.parse_args(None)</code> still reads <code>sys.argv[1:]</code> normally, while tests can pass a plain list like <code>[\"check\", \"day.csv\"]</code> and inspect the returned <code>int</code> directly. By contrast, Version A forces tests to spawn subprocesses or patch <code>sys.argv</code> and catch <code>SystemExit</code>. Note that <code>[project.scripts]</code> works with either style—returning an <code>int</code> or calling <code>sys.exit()</code>.",
   "gtVi": "Khi <code>argv</code> là <code>None</code>, <code>parser.parse_args(None)</code> vẫn tự đọc <code>sys.argv[1:]</code> bình thường, còn khi test thì chỉ cần truyền list như <code>[\"check\", \"day.csv\"]</code> rồi so trực tiếp mã thoát <code>int</code> trả về. Ngược lại, Bản A buộc bài test phải chạy tiến trình phụ hoặc sửa <code>sys.argv</code> và bắt <code>SystemExit</code>. Cả hai bản đều khai báo được trong <code>[project.scripts]</code>, nhưng Bản B dễ kiểm thử hơn hẳn."
  },
  {
   "ch": 6,
   "nguon": "py-6-7-an-toan-cai-goi",
   "en": "<p>Your team configures <code>no-build = true</code> and <code>exclude-newer = \"7 days\"</code> under <code>[tool.uv]</code> in <code>pyproject.toml</code> to reduce supply-chain risk. Which TWO statements accurately describe remaining behaviors or edge cases in Python 3.15? (Choose TWO)</p>",
   "vi": "<p>Nhóm bạn bật <code>no-build = true</code> và <code>exclude-newer = \"7 days\"</code> trong mục <code>[tool.uv]</code> của <code>pyproject.toml</code> để giảm rủi ro chuỗi cung ứng. Hai phát biểu nào sau đây mô tả đúng các hành vi hoặc ca biên còn lại trong Python 3.15? (Chọn HAI)</p>",
   "pa": [
    [
     "A malicious wheel can still run code on every Python startup via a <code>.pth</code> or <code>.start</code> file even when nothing imports it.",
     "Một wheel độc hại vẫn chạy được mã mỗi lần Python khởi động thông qua tệp <code>.pth</code> hoặc <code>.start</code> dù không ai import gói đó."
    ],
    [
     "Urgent fixes younger than 7 days need <code>exclude-newer-package</code> in <code>pyproject.toml</code>, not a one-off CLI flag, so later locks keep the fix.",
     "Bản vá gấp mới hơn 7 ngày cần ghi <code>exclude-newer-package</code> trong <code>pyproject.toml</code>, không chỉ cờ CLI, để lần lock sau không hạ ngược bản."
    ],
    [
     "Setting <code>no-build = true</code> guarantees that installed wheels cannot execute any code until your program explicitly runs <code>import</code> on that package.",
     "Đặt <code>no-build = true</code> bảo đảm mọi wheel đã cài không thể chạy bất kỳ dòng mã nào cho tới khi chương trình thật sự <code>import</code> gói đó."
    ],
    [
     "Running <code>uv audit</code> only on pull requests is enough because a locked <code>uv.lock</code> cannot acquire new known vulnerabilities until dependencies change.",
     "Chỉ cần chạy <code>uv audit</code> trên pull request là đủ vì tệp <code>uv.lock</code> đã khoá phiên bản sẽ không phát sinh lỗ hổng mới khi mã chưa đổi."
    ],
    [
     "Installing packages by their Python import name (such as <code>uv add cv2</code> or <code>uv add yaml</code>) is safer because PyPI reserves import names for official libraries.",
     "Cài gói theo đúng tên dùng khi import (như <code>uv add cv2</code> hay <code>uv add yaml</code>) an toàn hơn vì PyPI giữ riêng tên import cho thư viện chính chủ."
    ]
   ],
   "so_dung": 2,
   "gtEn": "<code>no-build = true</code> stops <code>setup.py</code> execution during sdist builds, but a wheel can still ship a <code>.pth</code> (or Python 3.15 <code>.start</code>) file that runs whenever Python starts. Also, bypassing the 7-day cooldown via a CLI flag only affects one call, so the exception must live in <code>pyproject.toml</code> under <code>exclude-newer-package</code>. Meanwhile, vulnerability databases grow daily even when <code>uv.lock</code> does not change (so audit nightly), and PyPI does not reserve import names like <code>cv2</code> or <code>yaml</code>.",
   "gtVi": "<code>no-build = true</code> chỉ chặn chạy <code>setup.py</code> khi dựng sdist, còn wheel vẫn có thể chứa tệp <code>.pth</code> (hoặc <code>.start</code> từ Python 3.15) chạy ngay mỗi lần Python khởi động. Ngoài ra, nếu vượt mốc 7 ngày bằng cờ dòng lệnh một lần thì <code>uv sync --locked</code> sẽ từ chối và lần <code>uv lock</code> sau sẽ lặng lẽ hạ về bản cũ còn lỗi, nên phải ghi <code>exclude-newer-package</code> vào <code>pyproject.toml</code>. Danh sách lỗ hổng vẫn dài ra mỗi ngày nên cần chạy <code>uv audit</code> hằng đêm, còn PyPI không giữ tên import như <code>cv2</code> hay <code>yaml</code> cho gói chính chủ."
  },
  {
   "ch": 7,
   "nguon": "py-7-1-pytest-co-ban",
   "en": "A team marks integration tests with <code>@pytest.mark.integration</code> and runs <code>pytest -m integration</code> in a nightly CI job. A developer accidentally writes <code>@pytest.mark.intergration</code> on a new payment test, and CI stays green while silently skipping it. Which setting under <code>[tool.pytest]</code> in <code>pyproject.toml</code> (pytest 9+) turns unknown marks and misspelled pytest options into immediate errors?",
   "vi": "Nhóm bạn đánh dấu các bài test tích hợp bằng <code>@pytest.mark.integration</code> và chạy <code>pytest -m integration</code> trên CI ban đêm. Một lập trình viên gõ nhầm thành <code>@pytest.mark.intergration</code> ở bài test thanh toán mới, nhưng CI vẫn xanh và lặng lẽ bỏ qua bài test đó. Thiết lập nào trong mục <code>[tool.pytest]</code> của <code>pyproject.toml</code> (từ pytest 9) biến nhãn lạ và tuỳ chọn gõ sai thành lỗi ngay lập tức?",
   "pa": [
    [
     "Set <code>strict = true</code> to turn unknown marks and unrecognized config keys into errors.",
     "Đặt <code>strict = true</code> để biến nhãn lạ và khoá cấu hình không nhận ra thành lỗi."
    ],
    [
     "Set <code>testpaths = [\"tests\"]</code> so pytest checks every decorator inside that folder.",
     "Đặt <code>testpaths = [\"tests\"]</code> để pytest kiểm tra mọi decorator nằm trong thư mục test."
    ],
    [
     "Run <code>pytest -x --lf</code> so CI stops as soon as any test is deselected.",
     "Chạy <code>pytest -x --lf</code> để CI dừng ngay khi có test bị bỏ lọc."
    ],
    [
     "Pass <code>--cov-branch</code> to reject any function with a misspelled mark.",
     "Thêm <code>--cov-branch</code> để chặn mọi hàm có nhãn gõ sai chính tả."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Under <code>[tool.pytest]</code> (introduced in pytest 9, replacing <code>[tool.pytest.ini_options]</code>), <code>strict = true</code> rejects unregistered marks and unknown configuration keys instead of silently treating a typo as a new mark. Running <code>pytest -x --lf</code> only stops on failures and reruns previously failed tests; a deselected test is not a failure.",
   "gtVi": "Trong mục <code>[tool.pytest]</code> (có từ pytest 9, thay cho <code>[tool.pytest.ini_options]</code>), thiết lập <code>strict = true</code> từ chối nhãn chưa khai báo và khoá cấu hình lạ thay vì lặng lẽ coi lỗi gõ sai là một nhãn mới. Lệnh <code>pytest -x --lf</code> chỉ dừng khi có test đỏ và chạy lại test đỏ của lượt trước; một test bị lọc bỏ không được tính là lỗi."
  },
  {
   "ch": 7,
   "nguon": "py-7-2-fixture",
   "en": "Coming from Jest <code>beforeEach</code>, a developer puts <code>@pytest.fixture(autouse=True)</code> in <code>tests/conftest.py</code> to spin up a temporary SQLite database and seed five tables before every test, even though 70 of the 80 tests are pure calculation tests. Why is this a poor fit for pytest, and when is <code>autouse=True</code> actually appropriate?",
   "vi": "Quen dùng <code>beforeEach</code> trong Jest, một lập trình viên đặt <code>@pytest.fixture(autouse=True)</code> trong <code>tests/conftest.py</code> để dựng cơ sở dữ liệu SQLite tạm và chèn sẵn năm bảng trước mọi test, dù 70 trên 80 test chỉ là hàm tính thuần. Vì sao cách này không hợp với pytest, và khi nào mới nên dùng <code>autouse=True</code>?",
   "pa": [
    [
     "It slows pure tests and hides dependencies; request fixtures via parameters and save <code>autouse=True</code> for safety nets like blocking real network calls.",
     "Nó làm chậm test thuần và giấu phụ thuộc; hãy xin fixture qua tham số, chỉ dùng <code>autouse=True</code> cho lưới an toàn như chặn gọi mạng thật."
    ],
    [
     "Fixtures in <code>conftest.py</code> cannot use <code>autouse=True</code> across test files; move it into each test module and import it explicitly at the top.",
     "Fixture trong <code>conftest.py</code> không dùng được <code>autouse=True</code> xuyên tệp; cần dời nó vào từng tệp test rồi import trực tiếp ở đầu tệp."
    ],
    [
     "<code>autouse=True</code> runs only once per session like <code>beforeAll</code>, so the 10 database tests will share mutated tables unless you change the scope.",
     "<code>autouse=True</code> chỉ chạy một lần cho cả phiên như <code>beforeAll</code>, nên 10 test cơ sở dữ liệu sẽ dùng chung bảng bị sửa nếu không đổi scope."
    ],
    [
     "<code>autouse=True</code> skips teardown code after <code>yield</code> whenever any test fails, leaving temporary SQLite files behind until the disk fills up.",
     "<code>autouse=True</code> bỏ qua phần dọn dẹp sau <code>yield</code> mỗi khi test đỏ, để sót lại các tệp SQLite tạm cho tới khi đầy ổ đĩa trên máy CI."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In pytest, tests declare only what they need in their parameters so setup stays fast and readable; <code>autouse=True</code> should be reserved for suite-wide guardrails such as preventing accidental network access. Contrary to the third option, <code>autouse=True</code> still uses the default <code>function</code> scope, so it runs before every single one of the 80 tests.",
   "gtVi": "Trong pytest, mỗi test chỉ khai báo thứ mình cần ở tham số để bộ test chạy nhanh và dễ đọc; <code>autouse=True</code> chỉ nên dành cho lưới an toàn toàn cục như chặn gọi mạng thật. Trái với phương án ba, <code>autouse=True</code> vẫn giữ phạm vi mặc định là <code>function</code> nên nó sẽ chạy thừa trước cả 70 bài test thuần."
  },
  {
   "ch": 7,
   "nguon": "py-7-3-parametrize",
   "en": "You test the currency formatter below with Hypothesis:<pre><code>def format_vnd(amount: int) -&gt; str:\n    text = str(amount)\n    parts = []\n    while text:\n        parts.insert(0, text[-3:])\n        text = text[:-3]\n    return \".\".join(parts) + \" VND\"\n\n@given(st.integers())\ndef test_groups(amount):\n    first, *rest = format_vnd(amount).removesuffix(\" VND\").split(\".\")\n    assert 1 &lt;= len(first.removeprefix(\"-\")) &lt;= 3\n    assert all(len(g) == 3 for g in rest)</code></pre>All example tests for <code>0</code>, <code>999</code>, <code>1000</code>, and <code>1250000</code> passed. What smallest failing input does Hypothesis shrink to, and what buggy output does <code>format_vnd</code> produce for it?",
   "vi": "Bạn kiểm thử hàm định dạng tiền dưới đây bằng Hypothesis:<pre><code>def format_vnd(amount: int) -&gt; str:\n    text = str(amount)\n    parts = []\n    while text:\n        parts.insert(0, text[-3:])\n        text = text[:-3]\n    return \".\".join(parts) + \" VND\"\n\n@given(st.integers())\ndef test_groups(amount):\n    first, *rest = format_vnd(amount).removesuffix(\" VND\").split(\".\")\n    assert 1 &lt;= len(first.removeprefix(\"-\")) &lt;= 3\n    assert all(len(g) == 3 for g in rest)</code></pre>Các ca ví dụ với <code>0</code>, <code>999</code>, <code>1000</code> và <code>1250000</code> đều đã xanh. Hypothesis thu gọn về đầu vào lỗi nhỏ nhất nào, và <code>format_vnd</code> trả ra chuỗi sai gì?",
   "pa": [
    [
     "<code>amount = -100</code>, giving <code>\"-.100 VND\"</code> because slicing from the right splits off the minus sign.",
     "<code>amount = -100</code>, ra <code>\"-.100 VND\"</code> vì cắt từ phải sang đã tách riêng dấu trừ ra một nhóm."
    ],
    [
     "<code>amount = -1</code>, giving <code>\"-.1 VND\"</code> because the minus sign forms its own slice.",
     "<code>amount = -1</code>, ra <code>\"-.1 VND\"</code> vì dấu trừ bị tách thành lát cắt riêng."
    ],
    [
     "<code>amount = -1000</code>, giving <code>\"-1.000 VND\"</code> and failing because <code>len(first)</code> becomes 2 with the minus sign.",
     "<code>amount = -1000</code>, ra <code>\"-1.000 VND\"</code> và hỏng vì <code>len(first)</code> bằng 2 khi tính cả dấu trừ ở đầu."
    ],
    [
     "<code>amount = 1000000</code>, giving <code>\".1.000.000 VND\"</code> because the loop inserts an extra empty string at the end.",
     "<code>amount = 1000000</code>, ra <code>\".1.000.000 VND\"</code> vì vòng lặp chèn thêm một chuỗi rỗng khi <code>text</code> hết ký tự."
    ]
   ],
   "so_dung": 1,
   "gtEn": "For <code>-99</code>, <code>str(-99)</code> has length 3 so the loop takes <code>\"-99\"</code> in one step and passes. At <code>-100</code> (length 4), the loop takes <code>\"100\"</code> then <code>\"-\"</code>, joining them into <code>\"-.100 VND\"</code> where <code>first.removeprefix(\"-\")</code> has length 0. <code>-1</code> has length 2 so it returns <code>\"-1 VND\"</code> and passes.",
   "gtVi": "Với <code>-99</code>, chuỗi <code>\"-99\"</code> dài 3 ký tự nên vòng lặp lấy hết trong một lượt và vẫn xanh. Tới <code>-100</code> (dài 4 ký tự), vòng lặp tách <code>\"100\"</code> rồi <code>\"-\"</code> và ghép thành <code>\"-.100 VND\"</code>, khiến <code>first.removeprefix(\"-\")</code> dài 0. Giá trị <code>-1</code> chỉ dài 2 ký tự nên trả về <code>\"-1 VND\"</code> và không hề hỏng."
  },
  {
   "ch": 7,
   "nguon": "py-7-4-mock-pytest",
   "en": "After a refactor adds a required <code>weight: float</code> parameter to <code>Partner.book</code>, the test below still passes, yet production crashes with <code>TypeError</code>:<pre><code>class Partner:\n    def book(self, code: str, weight: float) -&gt; str:\n        raise RuntimeError(\"network\")\n\ndef book_all(partner, codes):\n    return [partner.book(code) for code in codes]\n\ndef test_book_all():\n    partner = Mock()\n    partner.book.return_value = \"B-1\"\n    assert book_all(partner, [\"SM-1\"]) == [\"B-1\"]</code></pre>Why did the test miss the missing argument, and how should you replace <code>Mock()</code>?",
   "vi": "Sau một đợt refactor thêm tham số bắt buộc <code>weight: float</code> vào <code>Partner.book</code>, bài test dưới đây vẫn xanh, nhưng lên production thì sập với <code>TypeError</code>:<pre><code>class Partner:\n    def book(self, code: str, weight: float) -&gt; str:\n        raise RuntimeError(\"network\")\n\ndef book_all(partner, codes):\n    return [partner.book(code) for code in codes]\n\ndef test_book_all():\n    partner = Mock()\n    partner.book.return_value = \"B-1\"\n    assert book_all(partner, [\"SM-1\"]) == [\"B-1\"]</code></pre>Vì sao bài test lọt lỗi thiếu đối số, và bạn nên thay <code>Mock()</code> bằng gì?",
   "pa": [
    [
     "A bare <code>Mock()</code> accepts any arguments; use <code>create_autospec(Partner, instance=True)</code> so calls are checked against <code>Partner.book</code>'s real signature.",
     "<code>Mock()</code> trơn chấp nhận mọi đối số; hãy dùng <code>create_autospec(Partner, instance=True)</code> để kiểm đúng chữ ký thật của <code>Partner.book</code>."
    ],
    [
     "A bare <code>Mock()</code> ignores return types; add <code>partner.book.assert_called_once_with(\"SM-1\")</code> so pytest detects the missing <code>weight</code> parameter.",
     "<code>Mock()</code> trơn bỏ qua kiểu trả về; hãy thêm <code>partner.book.assert_called_once_with(\"SM-1\")</code> để pytest phát hiện thiếu tham số <code>weight</code>."
    ],
    [
     "<code>Mock()</code> only validates parameters when patched with <code>monkeypatch.setattr</code>; pass <code>monkeypatch</code> to patch <code>Partner.book</code> directly.",
     "<code>Mock()</code> chỉ kiểm tra tham số khi đi qua <code>monkeypatch.setattr</code>; hãy dùng <code>monkeypatch</code> để vá thẳng <code>Partner.book</code>."
    ],
    [
     "<code>Mock()</code> treats class methods as optional; pass <code>Partner()</code> directly into <code>book_all</code> and wrap the call in <code>pytest.raises(RuntimeError)</code>.",
     "<code>Mock()</code> coi các phương thức là tuỳ chọn; hãy truyền thẳng <code>Partner()</code> vào <code>book_all</code> và bọc lời gọi trong <code>pytest.raises(RuntimeError)</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A plain <code>Mock()</code> says yes to any method name and any argument list. <code>create_autospec(Partner, instance=True)</code> mirrors the real class's methods and signatures, immediately raising <code>TypeError: missing a required argument: 'weight'</code>. Adding <code>assert_called_once_with(\"SM-1\")</code> still passes because it only checks that the mock received what the buggy code sent.",
   "gtVi": "<code>Mock()</code> trơn chấp nhận mọi tên phương thức và mọi bộ đối số. <code>create_autospec(Partner, instance=True)</code> sao chép đúng tên và chữ ký của lớp thật, nên sẽ lập tức ném <code>TypeError: missing a required argument: 'weight'</code>. Thêm <code>assert_called_once_with(\"SM-1\")</code> vẫn xanh vì nó chỉ xác nhận mock nhận đúng thứ mã lỗi vừa gọi."
  },
  {
   "ch": 8,
   "nguon": "py-8-1-requests-httpx",
   "en": "An internal web tool adds an \"Import JSON from URL\" feature whose backend runs:<pre><code>def import_from_link(user_url: str) -&gt; bytes:\n    return httpx.get(user_url, follow_redirects=True, timeout=5).content</code></pre>During a security review, this function is flagged as high risk. What attack does it enable, and what is the right defense?",
   "vi": "Một công cụ nội bộ thêm tính năng \"Nhập JSON từ URL\" với hàm backend:<pre><code>def import_from_link(user_url: str) -&gt; bytes:\n    return httpx.get(user_url, follow_redirects=True, timeout=5).content</code></pre>Khi soát bảo mật, hàm này bị gắn cờ rủi ro cao. Nó mở ra kiểu tấn công nào, và cách phòng đúng là gì?",
   "pa": [
    [
     "SSRF to internal or cloud-metadata hosts (even via redirects); allowlist your own hosts, disable <code>follow_redirects</code>, and stream with a byte limit.",
     "SSRF tới máy nội bộ hay metadata đám mây (kể cả qua redirect); chỉ cho host định sẵn, tắt <code>follow_redirects</code> và stream có chặn dung lượng."
    ],
    [
     "TLS downgrade because <code>httpx.get</code> skips certificate checks unless <code>verify=True</code> is passed; switch to <code>requests.get</code> with default settings.",
     "Hạ cấp TLS vì <code>httpx.get</code> bỏ qua kiểm chứng chỉ nếu không ghi <code>verify=True</code>; hãy đổi sang <code>requests.get</code> với thiết lập mặc định."
    ],
    [
     "SQL injection because <code>user_url</code> can smuggle query strings into the JSON payload; pass <code>params={\"url\": user_url}</code> instead of calling <code>user_url</code>.",
     "Chèn SQL vì <code>user_url</code> có thể lén đưa tham số truy vấn vào thân JSON; hãy sửa bằng cách truyền <code>params={\"url\": user_url}</code> thay vì gọi thẳng <code>user_url</code>."
    ],
    [
     "Connection exhaustion only: <code>httpx.get</code> opens a new socket per call; moving it to a shared <code>httpx.Client(follow_redirects=True)</code> closes the security hole.",
     "Chỉ cạn kiệt kết nối: gọi <code>httpx.get</code> mở socket mới mỗi lần; đưa vào một <code>httpx.Client(follow_redirects=True)</code> dùng chung là đóng kín lỗ hổng bảo mật."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Letting users pick the URL makes your server send requests from inside the private network—to <code>http://localhost:8080/admin</code> or cloud metadata at <code>169.254.169.254</code>, even hidden behind a 302 redirect—and <code>.content</code> reads unbounded bodies into RAM. Using a shared <code>httpx.Client</code> with <code>follow_redirects=True</code> improves connection reuse but leaves the SSRF and memory-exhaustion risks completely open.",
   "gtVi": "Để người dùng tự đưa URL khiến máy chủ của bạn gọi từ bên trong mạng nội bộ tới <code>http://localhost:8080/admin</code> hoặc metadata đám mây <code>169.254.169.254</code> (kể cả giấu sau chuyển hướng 302), còn <code>.content</code> thì nạp toàn bộ thân dữ liệu không giới hạn vào RAM. Dùng <code>httpx.Client</code> chung có bật <code>follow_redirects=True</code> chỉ tiết kiệm kết nối chứ không hề chặn được SSRF hay tràn bộ nhớ."
  },
  {
   "ch": 8,
   "nguon": "py-8-2-loi-http",
   "en": "Your <code>@retry(times=4, at_most=60)</code> decorator (<code>at_most</code> caps the total wait in seconds) calls a partner API that returns HTTP <code>503</code> with header <code>Retry-After: 3600</code>. A teammate proposes capping the sleep with <code>wait = min(wait, 60)</code> so the night job retries after one minute instead of hanging for an hour. Why is that a mistake, and what should <code>retry</code> do instead?",
   "vi": "Decorator <code>@retry(times=4, at_most=60)</code> của bạn (<code>at_most</code> là trần tổng thời gian chờ, tính bằng giây) gọi API đối tác và nhận mã HTTP <code>503</code> kèm header <code>Retry-After: 3600</code>. Đồng nghiệp đề xuất kẹp thời gian ngủ bằng <code>wait = min(wait, 60)</code> để tác vụ đêm thử lại sau một phút thay vì ngủ cả tiếng. Vì sao cách đó sai, và <code>retry</code> nên làm gì?",
   "pa": [
    [
     "Retrying earlier than <code>Retry-After</code> risks getting blocked; if total wait exceeds <code>at_most</code>, stop immediately and re-raise the error.",
     "Gọi lại sớm hơn <code>Retry-After</code> rất dễ bị chặn; khi tổng thời gian chờ vượt <code>at_most</code>, hãy dừng ngay và ném lỗi ra ngoài."
    ],
    [
     "Capping at 60 seconds works for <code>503</code> but not <code>429</code>; switch to exponential backoff (0.5 s, 1 s, 2 s) whenever <code>Retry-After</code> is larger than <code>at_most</code>.",
     "Kẹp 60 giây dùng được cho <code>503</code> nhưng không dùng cho <code>429</code>; hãy chuyển về lùi dần theo hàm mũ (0,5 giây, 1 giây, 2 giây) mỗi khi <code>Retry-After</code> vượt <code>at_most</code>."
    ],
    [
     "Capping removes jitter and synchronizes retries; subtract a random number between 0 and 10 seconds from <code>Retry-After</code> before calling <code>sleep</code>.",
     "Kẹp làm mất phần nhiễu ngẫu nhiên nên các client gọi trùng lúc; hãy trừ đi một số ngẫu nhiên từ 0 tới 10 giây khỏi <code>Retry-After</code> trước khi ngủ."
    ],
    [
     "<code>at_most</code> only caps network transport errors; for <code>Retry-After: 3600</code>, sleep the full hour first.",
     "<code>at_most</code> chỉ chặn lỗi đường truyền; với <code>Retry-After: 3600</code> thì phải ngủ đủ một tiếng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When a server asks you to wait an hour, either wait at least that long (plus small positive jitter, never less) or give up right away and report the failure. Ignoring <code>Retry-After</code> by capping it to 60 seconds or falling back to 0.5-second exponential backoff hammers an overloaded partner and is the fastest way to get banned.",
   "gtVi": "Khi máy chủ yêu cầu chờ một giờ, bạn chỉ có hai lựa chọn hợp lệ: chờ đủ ít nhất từng đó (cộng thêm chút nhiễu dương, không bao giờ trừ bớt) hoặc bỏ cuộc ngay và báo lỗi. Bỏ qua <code>Retry-After</code> bằng cách kẹp xuống 60 giây hay lùi dần từ 0,5 giây là dồn lời gọi vào đối tác đang quá tải và là cách nhanh nhất để bị chặn."
  },
  {
   "ch": 8,
   "nguon": "py-8-3-xac-thuc-api",
   "en": "Which TWO statements about handling API keys with <code>httpx.Client</code> in production are correct? (Choose TWO)",
   "vi": "Hai phát biểu nào sau đây về việc quản lý API key với <code>httpx.Client</code> khi chạy thật là đúng? (Chọn HAI)",
   "pa": [
    [
     "Although <code>repr(client.headers)</code> masks <code>Authorization</code>, calling <code>print(dict(client.headers))</code> exposes the raw secret.",
     "Dù <code>repr(client.headers)</code> giấu giá trị của <code>Authorization</code>, gọi <code>print(dict(client.headers))</code> vẫn làm lộ nguyên khoá bí mật."
    ],
    [
     "A key copied from a file with a trailing newline is rejected by <code>httpx</code> and may appear in the error text, so call <code>.strip()</code> when loading it.",
     "Khoá chép từ tệp còn dính ký tự xuống dòng ở cuối bị <code>httpx</code> từ chối và có thể hiện trong câu lỗi, nên cần gọi <code>.strip()</code> khi đọc."
    ],
    [
     "Creating <code>client = httpx.Client(headers={\"Authorization\": os.environ[\"KEY\"]})</code> at module top level is recommended so every function shares one pool.",
     "Nên tạo <code>client = httpx.Client(headers={\"Authorization\": os.environ[\"KEY\"]})</code> ngay đầu module để mọi hàm tự động dùng chung một bể kết nối."
    ],
    [
     "Sharing one <code>httpx.Client</code> across two partner APIs is safe as long as you pass each partner's full URL into <code>client.get(...)</code>.",
     "Dùng chung một <code>httpx.Client</code> cho hai API đối tác khác nhau vẫn an toàn miễn là bạn truyền đủ URL của từng đối tác vào <code>client.get(...)</code>."
    ],
    [
     "Committing recorded HTTP test cassettes captured from real calls is safe because <code>httpx</code> automatically strips auth headers before saving responses.",
     "Commit các bản ghi HTTP test (cassette) thu từ lời gọi thật lên git là an toàn vì <code>httpx</code> tự động xoá header xác thực trước khi lưu."
    ]
   ],
   "so_dung": 2,
   "gtEn": "<code>httpx</code> redacts <code>Authorization</code> in <code>repr(client.headers)</code>, not when converted to a plain <code>dict</code>, and rejects keys containing control characters like <code>\\n</code> with an exception that can include the key value. Creating a global client at import time breaks tests and <code>--help</code> whenever the env var is unset, and sharing one client across partners risks sending partner A's key to partner B.",
   "gtVi": "<code>httpx</code> chỉ che <code>Authorization</code> trong <code>repr(client.headers)</code> chứ không che khi đổi sang <code>dict</code> thường, và từ chối khoá có ký tự xuống dòng kèm ngoại lệ có thể in ra chính khoá đó. Tạo client toàn cục ngay đầu module làm hỏng cả test lẫn lệnh <code>--help</code> khi thiếu biến môi trường, còn dùng chung một client cho hai đối tác dễ gửi nhầm khoá của bên A sang bên B."
  },
  {
   "ch": 8,
   "nguon": "py-8-5-phan-trang-han-muc",
   "en": "A partner API has 23 orders in total, but its server caps every page to at most 5 items regardless of the requested <code>size</code>. You run:<pre><code>def fetch_all(client, size=10):\n    for page in itertools.count(1):\n        items = client.get(\"/pages\", params={\"page\": page, \"size\": size}).raise_for_status().json()[\"items\"]\n        yield from items\n        if len(items) &lt; size:\n            return</code></pre>What happens when you iterate over <code>fetch_all(client)</code>, and how do you fix it?",
   "vi": "Một API đối tác có tổng cộng 23 đơn hàng, nhưng phía máy chủ luôn giới hạn mỗi trang nhiều nhất 5 mục bất kể bạn xin <code>size</code> bao nhiêu. Bạn chạy đoạn mã:<pre><code>def fetch_all(client, size=10):\n    for page in itertools.count(1):\n        items = client.get(\"/pages\", params={\"page\": page, \"size\": size}).raise_for_status().json()[\"items\"]\n        yield from items\n        if len(items) &lt; size:\n            return</code></pre>Chuyện gì xảy ra khi duyệt qua <code>fetch_all(client)</code>, và sửa thế nào?",
   "pa": [
    [
     "It stops after page 1 with 5 orders because <code>5 &lt; 10</code>; stop only on an empty page (<code>if not items: return</code>).",
     "Hàm dừng sau trang 1 với 5 đơn vì <code>5 &lt; 10</code>; hãy chỉ dừng khi gặp trang rỗng (<code>if not items: return</code>)."
    ],
    [
     "It loops forever because <code>itertools.count(1)</code> has no upper bound; replace it with <code>range(1, size + 1)</code>.",
     "Hàm lặp vô hạn vì <code>itertools.count(1)</code> không có chặn trên; hãy thay bằng <code>range(1, size + 1)</code>."
    ],
    [
     "It raises an unhandled <code>StopIteration</code> on page 5; wrap <code>yield from items</code> inside <code>try ... except StopIteration</code>.",
     "Hàm ném <code>StopIteration</code> chưa được bắt ở trang 5; hãy bọc <code>yield from items</code> trong <code>try ... except StopIteration</code>."
    ],
    [
     "It fetches all 23 orders cleanly, because <code>yield from</code> keeps advancing <code>page</code> until the JSON list comes back empty.",
     "Hàm vẫn lấy đủ 23 đơn bình thường, vì <code>yield from</code> tự động tăng <code>page</code> cho tới khi mảng JSON trả về rỗng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When a server enforces a smaller maximum page size (5) than the caller's <code>size=10</code>, even page 1 looks like a \"short page\" (<code>len(items) &lt; size</code>), silently dropping 18 of the 23 orders. Stopping only on an empty page (<code>if not items: return</code>) costs one extra request at the end but never truncates results early; adding a safety page cap prevents infinite loops on broken servers.",
   "gtVi": "Khi máy chủ giới hạn cỡ trang tối đa (5) nhỏ hơn <code>size=10</code> mà client xin, ngay trang 1 đã bị coi là \"trang thiếu\" (<code>len(items) &lt; size</code>) và lặng lẽ bỏ sót 18 trên 23 đơn. Chỉ dừng khi gặp trang rỗng (<code>if not items: return</code>) tốn thêm một lời gọi ở cuối nhưng không bao giờ cắt cụt dữ liệu; có thể kèm thêm chặn trên số trang để chống lặp vô hạn khi máy chủ lỗi."
  },
  {
   "ch": 9,
   "nguon": "py-9-1-async-await",
   "en": "What does this Python 3.15 program print, and why is it a severe security bug?<pre><code>import asyncio\n\nasync def check_token(token: str) -&gt; bool:\n    await asyncio.sleep(0)\n    return token == \"valid-secret\"\n\nasync def handle(token: str) -&gt; str:\n    if not check_token(token):\n        return \"denied\"\n    return \"allowed\"\n\nprint(asyncio.run(handle(\"wrong\")))</code></pre>",
   "vi": "Đoạn mã Python 3.15 sau in ra gì, và vì sao đây là một lỗ hổng bảo mật nghiêm trọng?<pre><code>import asyncio\n\nasync def check_token(token: str) -&gt; bool:\n    await asyncio.sleep(0)\n    return token == \"valid-secret\"\n\nasync def handle(token: str) -&gt; str:\n    if not check_token(token):\n        return \"denied\"\n    return \"allowed\"\n\nprint(asyncio.run(handle(\"wrong\")))</code></pre>",
   "pa": [
    [
     "Prints <code>allowed</code> (with a <code>RuntimeWarning</code>) because <code>check_token</code> was not awaited and coroutines are truthy.",
     "In ra <code>allowed</code> (kèm <code>RuntimeWarning</code>) vì quên <code>await</code> trước <code>check_token</code>, mà coroutine luôn đúng."
    ],
    [
     "Raises <code>TypeError</code> because Python forbids unawaited coroutines in <code>if</code> checks.",
     "Ném <code>TypeError</code> vì Python cấm dùng coroutine chưa await trong câu <code>if</code>."
    ],
    [
     "Prints <code>denied</code> after pausing briefly because <code>asyncio.run</code> implicitly awaits every coroutine created inside <code>handle</code>.",
     "In ra <code>denied</code> sau một thoáng chờ vì <code>asyncio.run</code> tự động await mọi coroutine được tạo bên trong <code>handle</code>."
    ],
    [
     "Prints <code>allowed</code> only on the first call, because <code>check_token</code> starts eagerly like a JavaScript Promise and caches state.",
     "Chỉ in <code>allowed</code> ở lần gọi đầu, vì <code>check_token</code> chạy ngay như Promise trong JavaScript rồi lưu đệm trạng thái."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Calling an <code>async def</code> function without <code>await</code> only returns a coroutine object, which is always truthy—so <code>not check_token(token)</code> is always <code>False</code> and every invalid token gets <code>\"allowed\"</code> while tests with valid tokens still pass. Python does not raise a <code>TypeError</code>; you catch this with negative auth tests, strict <code>pyright</code>, and <code>filterwarnings = [\"error\"]</code>.",
   "gtVi": "Gọi hàm <code>async def</code> mà thiếu <code>await</code> chỉ trả về đối tượng coroutine, mà coroutine thì luôn truthy nên <code>not check_token(token)</code> luôn là <code>False</code>, khiến mọi token sai đều nhận <code>\"allowed\"</code> trong khi test với token đúng vẫn xanh. Python không ném <code>TypeError</code> ở đây; cần chặn bằng test với token sai, <code>pyright</code> strict và <code>filterwarnings = [\"error\"]</code>."
  },
  {
   "ch": 9,
   "nguon": "py-9-2-gather-task",
   "en": "What happens when you run this Python 3.15 code?<pre><code>import asyncio\n\nasync def load():\n    raise ValueError(\"bad price\")\n\nasync def main():\n    try:\n        async with asyncio.TaskGroup() as tg:\n            tg.create_task(load())\n    except ValueError:\n        return \"handled\"\n\nprint(asyncio.run(main()))</code></pre>",
   "vi": "Chuyện gì xảy ra khi chạy đoạn mã Python 3.15 sau?<pre><code>import asyncio\n\nasync def load():\n    raise ValueError(\"bad price\")\n\nasync def main():\n    try:\n        async with asyncio.TaskGroup() as tg:\n            tg.create_task(load())\n    except ValueError:\n        return \"handled\"\n\nprint(asyncio.run(main()))</code></pre>",
   "pa": [
    [
     "<code>except ValueError:</code> misses the <code>ExceptionGroup</code> raised by <code>TaskGroup</code>; use <code>except* ValueError as eg:</code> instead.",
     "<code>except ValueError:</code> bỏ lọt <code>ExceptionGroup</code> của <code>TaskGroup</code>; hãy dùng <code>except* ValueError as eg:</code>."
    ],
    [
     "It prints <code>handled</code> because <code>TaskGroup</code> only wraps errors in an <code>ExceptionGroup</code> when two or more tasks fail together.",
     "In ra <code>handled</code> vì <code>TaskGroup</code> chỉ gói lỗi vào <code>ExceptionGroup</code> khi có từ hai task trở lên cùng hỏng."
    ],
    [
     "It prints <code>None</code> because <code>TaskGroup</code> swallows exceptions from child tasks unless you call <code>task.result()</code> after the block.",
     "In ra <code>None</code> vì <code>TaskGroup</code> nuốt ngoại lệ của task con trừ khi bạn gọi <code>task.result()</code> sau khối <code>async with</code>."
    ],
    [
     "It raises <code>asyncio.CancelledError</code> instead of <code>ValueError</code>, so you must catch <code>CancelledError</code> outside the <code>TaskGroup</code>.",
     "Ném <code>asyncio.CancelledError</code> thay vì <code>ValueError</code>, nên bạn phải bắt <code>CancelledError</code> bên ngoài khối <code>TaskGroup</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Even when only one child task fails, <code>asyncio.TaskGroup</code> raises an <code>ExceptionGroup</code>, which is not a subclass of <code>ValueError</code>, so a plain <code>except ValueError:</code> misses it completely. Use <code>except* ValueError as eg:</code> to extract and handle matching exceptions from the group. Note that <code>return</code> is a <code>SyntaxError</code> inside an <code>except*</code> block: assign the result to a variable there and return it after the block.",
   "gtVi": "Kể cả khi chỉ có một task con hỏng, <code>asyncio.TaskGroup</code> vẫn luôn ném <code>ExceptionGroup</code>, mà <code>ExceptionGroup</code> không phải lớp con của <code>ValueError</code> nên <code>except ValueError:</code> trơn bỏ lọt hoàn toàn. Cần dùng <code>except* ValueError as eg:</code> để tách và xử lý các lỗi cùng loại trong nhóm. Lưu ý: đặt <code>return</code> trong khối <code>except*</code> là <code>SyntaxError</code>, nên hãy gán kết quả vào biến rồi <code>return</code> sau khối."
  },
  {
   "ch": 9,
   "nguon": "py-9-4-loi-async",
   "en": "A developer fires a background notification without keeping the returned task:<pre><code>import asyncio\n\nasync def send_alert(msg: str) -&gt; None:\n    await asyncio.sleep(0.01)\n    raise ConnectionError(\"smtp down\")\n\nasync def finish() -&gt; str:\n    asyncio.create_task(send_alert(\"ops\"))\n    await asyncio.sleep(0.03)\n    return \"done\"\n\nprint(asyncio.run(finish()))</code></pre>How does Python handle this orphaned task, and what second trap does not keeping a reference create?",
   "vi": "Một lập trình viên bắn tác vụ gửi cảnh báo chạy nền mà không giữ lại task trả về:<pre><code>import asyncio\n\nasync def send_alert(msg: str) -&gt; None:\n    await asyncio.sleep(0.01)\n    raise ConnectionError(\"smtp down\")\n\nasync def finish() -&gt; str:\n    asyncio.create_task(send_alert(\"ops\"))\n    await asyncio.sleep(0.03)\n    return \"done\"\n\nprint(asyncio.run(finish()))</code></pre>Python xử lý task mồ côi này ra sao, và việc không giữ tham chiếu còn tạo ra cái bẫy thứ hai nào?",
   "pa": [
    [
     "Prints <code>done</code> and only logs the error; also, the loop keeps only weak references, so GC can drop an unfinished task.",
     "Vẫn in <code>done</code> và chỉ ghi log lỗi; hơn nữa vòng lặp chỉ giữ tham chiếu yếu nên bộ dọn rác có thể huỷ task đang chạy dở."
    ],
    [
     "Crashes <code>asyncio.run</code> immediately with <code>ConnectionError</code> (like Node.js unhandled rejections), stopping all sibling tasks.",
     "Làm sập <code>asyncio.run</code> ngay lập tức với <code>ConnectionError</code> (giống lỗi promise không bắt ở Node.js), chặn mọi task khác."
    ],
    [
     "<code>send_alert</code> never starts without <code>await</code>, and the task stays pinned in memory forever as a permanent leak until exit.",
     "<code>send_alert</code> không hề bắt đầu chạy khi thiếu <code>await</code>, và task bị ghim mãi trong bộ nhớ thành rò rỉ cho tới khi thoát."
    ],
    [
     "Prints <code>done</code> and silently retries <code>send_alert</code> until <code>asyncio.run</code> closes, surfacing errors only under <code>debug=True</code>.",
     "In ra <code>done</code> rồi tự động thử lại <code>send_alert</code> cho tới khi <code>asyncio.run</code> đóng, chỉ báo lỗi nếu bật <code>debug=True</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unlike Node.js where an unhandled rejection terminates the process, Python lets <code>finish()</code> return <code>\"done\"</code> and only prints a log line about the unretrieved exception. In addition, the event loop keeps only a weak reference to tasks, so an unreferenced task can be garbage-collected mid-flight; put every task in a <code>TaskGroup</code> or a strong-reference <code>set</code> with an error callback.",
   "gtVi": "Khác với Node.js nơi promise không bắt làm dừng chương trình, Python vẫn để <code>finish()</code> trả về <code>\"done\"</code> và chỉ ghi một dòng log về ngoại lệ chưa được lấy. Ngoài ra, event loop chỉ giữ tham chiếu yếu tới task nên task không ai giữ có thể bị dọn mất giữa chừng; hãy đặt mọi task vào <code>TaskGroup</code> hoặc một <code>set</code> kèm hàm xử lý lỗi."
  },
  {
   "ch": 9,
   "nguon": "py-9-5-thread-process-gil",
   "en": "To speed up CPU-heavy Excel parsing, a developer changes <code>ThreadPoolExecutor</code> to <code>ProcessPoolExecutor</code> in this working code (<code>log_file</code> is an open file; the call sits inside <code>if __name__ == \"__main__\":</code>):<pre><code>def run_batch(paths, log_file):\n    with ProcessPoolExecutor(max_workers=4) as pool:\n        return list(pool.map(lambda p: parse_xlsx(p, log_file), paths))</code></pre>Why does this immediately fail with <code>ProcessPoolExecutor</code> even though it worked with threads, and how should you refactor it?",
   "vi": "Để tăng tốc đọc Excel nặng CPU, một lập trình viên đổi <code>ThreadPoolExecutor</code> sang <code>ProcessPoolExecutor</code> trong đoạn mã vốn chạy tốt sau (<code>log_file</code> là tệp đang mở; lời gọi đã nằm trong <code>if __name__ == \"__main__\":</code>):<pre><code>def run_batch(paths, log_file):\n    with ProcessPoolExecutor(max_workers=4) as pool:\n        return list(pool.map(lambda p: parse_xlsx(p, log_file), paths))</code></pre>Vì sao đổi sang <code>ProcessPoolExecutor</code> lại hỏng ngay dù trước đó chạy được với luồng, và cần sửa thế nào?",
   "pa": [
    [
     "<code>lambda</code> and open files cannot be pickled across processes; use a top-level function with <code>Path</code>s and write logs in the main process.",
     "<code>lambda</code> và tệp đang mở không pickle sang tiến trình khác được; dùng hàm tầng ngoài với <code>Path</code> và ghi log ở tiến trình chính."
    ],
    [
     "<code>ProcessPoolExecutor</code> does not support <code>pool.map</code> with a list of <code>Path</code> objects; convert each path to <code>str</code> and switch to <code>pool.submit</code>.",
     "<code>ProcessPoolExecutor</code> không hỗ trợ <code>pool.map</code> với danh sách đối tượng <code>Path</code>; hãy đổi từng đường dẫn sang <code>str</code> và chuyển qua <code>pool.submit</code>."
    ],
    [
     "The GIL still blocks four processes from reading files together; pass <code>chunksize=500</code> to <code>pool.map</code> so Python releases the GIL inside each worker.",
     "GIL vẫn chặn bốn tiến trình đọc tệp cùng lúc; hãy thêm <code>chunksize=500</code> vào <code>pool.map</code> để Python nhả GIL bên trong từng worker."
    ],
    [
     "<code>max_workers=4</code> exceeds the default process limit on macOS and Linux; omit <code>max_workers</code> so Python starts one worker per file in <code>paths</code>.",
     "<code>max_workers=4</code> vượt giới hạn tiến trình mặc định trên macOS và Linux; hãy bỏ <code>max_workers</code> để Python tự tạo mỗi tệp trong <code>paths</code> một worker."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Threads share memory so lambdas and open file handles work directly, but separate processes must serialize (pickle) the callable and its arguments. Lambdas, nested functions, open files, HTTP clients, and DB connections cannot be pickled: use a top-level function, pass only lightweight picklable data such as paths, and return small results to the parent process.",
   "gtVi": "Các luồng dùng chung bộ nhớ nên <code>lambda</code> và tệp đang mở chạy thẳng được, còn các tiến trình riêng phải đóng gói (pickle) hàm và đối số gửi sang. Hàm <code>lambda</code>, hàm lồng nhau, tệp đang mở, HTTP client và kết nối cơ sở dữ liệu đều không pickle được: hãy đưa hàm ra tầng ngoài cùng, chỉ truyền dữ liệu gọn như đường dẫn và trả kết quả nhỏ về tiến trình chính."
  },
  {
   "ch": 9,
   "nguon": "py-9-6-profiling",
   "en": "A nightly aggregation job slows down over time and is suddenly killed by the OS with no Python traceback. You suspect a line building a huge list in RAM:<pre><code>def total_a():\n    rows = [{\"code\": f\"SM-{n}\", \"amount\": n} for n in range(100_000)]\n    return sum(r[\"amount\"] for r in rows)\n\ndef total_b():\n    rows = ({\"code\": f\"SM-{n}\", \"amount\": n} for n in range(100_000))\n    return sum(r[\"amount\"] for r in rows)</code></pre>Which standard-library tool identifies the exact file and line allocating the most memory, and how do <code>total_a</code> and <code>total_b</code> compare?",
   "vi": "Một tác vụ tổng hợp ban đêm cứ chậm dần rồi bị hệ điều hành giết đột ngột mà không có traceback Python nào. Bạn nghi một dòng tạo list khổng lồ trong RAM:<pre><code>def total_a():\n    rows = [{\"code\": f\"SM-{n}\", \"amount\": n} for n in range(100_000)]\n    return sum(r[\"amount\"] for r in rows)\n\ndef total_b():\n    rows = ({\"code\": f\"SM-{n}\", \"amount\": n} for n in range(100_000))\n    return sum(r[\"amount\"] for r in rows)</code></pre>Công cụ thư viện chuẩn nào chỉ đúng tệp và số dòng ăn bộ nhớ nhiều nhất, và <code>total_a</code> khác <code>total_b</code> thế nào?",
   "pa": [
    [
     "<code>tracemalloc</code> (<code>take_snapshot().statistics(\"lineno\")</code>); <code>total_a</code> keeps all 100,000 dicts in RAM while <code>total_b</code> streams one at a time.",
     "<code>tracemalloc</code> (<code>take_snapshot().statistics(\"lineno\")</code>); <code>total_a</code> giữ cả 100.000 dict trong RAM, còn <code>total_b</code> duyệt từng cái một."
    ],
    [
     "<code>cProfile -s tottime</code>; both functions hit the same peak memory because <code>sum()</code> converts the generator into a tuple first.",
     "<code>cProfile -s tottime</code>; cả hai hàm tốn đỉnh bộ nhớ như nhau vì <code>sum()</code> phải chuyển hết generator thành tuple trước khi cộng."
    ],
    [
     "<code>timeit.repeat</code>; <code>total_b</code> allocates a 100,000-element tuple in RAM because parentheses create a tuple comprehension instead of a list.",
     "<code>timeit.repeat</code>; <code>total_b</code> cấp phát một tuple 100.000 phần tử trong RAM vì cặp ngoặc tròn tạo ra tuple comprehension thay cho list."
    ],
    [
     "<code>tracemalloc</code> (<code>get_traced_memory()</code>); <code>total_a</code> uses less memory because list comprehensions reuse one dict across loop iterations.",
     "<code>tracemalloc</code> (<code>get_traced_memory()</code>); <code>total_a</code> tốn ít bộ nhớ hơn vì list comprehension tái sử dụng cùng một đối tượng dict qua các vòng lặp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>tracemalloc.start()</code> followed by <code>take_snapshot().statistics(\"lineno\")</code> pinpoints the exact file and line of top allocations. Changing <code>[...]</code> to <code>(...)</code> creates a lazy generator expression (not a tuple comprehension), so <code>sum()</code> consumes one dict at a time (~1 KB peak vs ~27 MB for 100,000 dicts).",
   "gtVi": "Bật <code>tracemalloc.start()</code> rồi lấy <code>take_snapshot().statistics(\"lineno\")</code> sẽ chỉ rõ tệp và dòng cấp phát bộ nhớ nhiều nhất. Đổi <code>[...]</code> thành <code>(...)</code> tạo ra biểu thức generator lười (chứ không phải tuple comprehension), nên <code>sum()</code> chỉ giữ từng dict một (đỉnh khoảng 1 KB so với khoảng 27 MB khi tạo đủ 100.000 dict)."
  },
  {
   "ch": 10,
   "nguon": "py-10-1-numpy-co-ban",
   "en": "A database export loads parcel weights in grams as 32-bit integers into NumPy:<pre><code>import numpy as np\n\ngrams = np.array([2_000_000_000], dtype=np.int32)\nprint(grams * 2)</code></pre>What happens when this runs, and how do you prevent the bug?",
   "vi": "Một bản xuất từ cơ sở dữ liệu nạp khối lượng tính bằng gam ở dạng số nguyên 32-bit vào NumPy:<pre><code>import numpy as np\n\ngrams = np.array([2_000_000_000], dtype=np.int32)\nprint(grams * 2)</code></pre>Chuyện gì xảy ra khi chạy đoạn mã này, và sửa thế nào?",
   "pa": [
    [
     "It silently wraps to <code>[-294967296]</code> due to fixed int32 width; cast with <code>grams.astype(np.int64) * 2</code>.",
     "Số bị tràn âm thầm thành <code>[-294967296]</code> do độ rộng int32 cố định; hãy dùng <code>grams.astype(np.int64) * 2</code>."
    ],
    [
     "NumPy automatically promotes the result to <code>int64</code> and prints <code>[4000000000]</code>, just like Python's unbounded <code>int</code>.",
     "NumPy tự nâng kiểu kết quả lên <code>int64</code> và in ra <code>[4000000000]</code>, giống số nguyên <code>int</code> không giới hạn của Python."
    ],
    [
     "NumPy stops with <code>OverflowError</code> at runtime so you can catch it and convert the array to <code>dtype=np.float64</code>.",
     "NumPy dừng lại và ném <code>OverflowError</code> lúc chạy để bạn bắt lại rồi đổi cả mảng sang <code>dtype=np.float64</code>."
    ],
    [
     "It prints <code>[2000000000, 2000000000]</code> because multiplying a NumPy array by <code>2</code> repeats its elements like a Python list.",
     "In ra <code>[2000000000, 2000000000]</code> vì nhân mảng NumPy với <code>2</code> sẽ lặp lại các phần tử giống như list của Python."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unlike Python's built-in <code>int</code>, NumPy integer arrays have a fixed bit width: <code>2_000_000_000 * 2</code> exceeds the 32-bit signed max (~2.14 billion) and wraps around silently to <code>-294967296</code> without raising an exception. Converting to <code>np.int64</code> before arithmetic avoids the overflow; note that array multiplication is element-wise, not list repetition.",
   "gtVi": "Khác với <code>int</code> của Python, mảng số nguyên NumPy có độ rộng bit cố định: <code>2_000_000_000 * 2</code> vượt trần int32 có dấu (~2,14 tỷ) và lặng lẽ quay vòng thành <code>-294967296</code> mà không ném lỗi nào. Ép sang <code>np.int64</code> trước khi tính sẽ tránh tràn số; lưu ý rằng phép nhân trên mảng NumPy áp vào từng phần tử chứ không lặp mảng như list."
  },
  {
   "ch": 10,
   "nguon": "py-10-3-pandas-bien-doi",
   "en": "Branch <code>DN</code> has one order whose <code>amount</code> is missing (<code>&lt;NA&gt;</code>). Running <code>orders.groupby(\"city\")[\"amount\"].agg([\"sum\", \"count\", \"size\"])</code> prints:<pre><code>city     sum  count  size\nDN         0      0     1\nHN    215000      2     2</code></pre>Why does <code>DN</code> show <code>0</code> for <code>sum</code> even though its amount is unknown, and how do you avoid reporting 0 dong for an all-missing group?",
   "vi": "Chi nhánh <code>DN</code> có một đơn hàng bị thiếu cột <code>amount</code> (<code>&lt;NA&gt;</code>). Khi chạy <code>orders.groupby(\"city\")[\"amount\"].agg([\"sum\", \"count\", \"size\"])</code> thì bảng in ra:<pre><code>city     sum  count  size\nDN         0      0     1\nHN    215000      2     2</code></pre>Vì sao <code>DN</code> lại hiện <code>sum</code> bằng <code>0</code> dù không rõ số tiền, và làm sao để nhóm thiếu toàn bộ không bị báo thành 0 đồng?",
   "pa": [
    [
     "<code>sum</code> defaults an empty sum to <code>0</code> (<code>count &lt; size</code> flags the gap); pass <code>min_count=1</code> to <code>sum</code> to return missing.",
     "<code>sum</code> trả <code>0</code> cho tổng rỗng (<code>count &lt; size</code> báo có ô thiếu); truyền <code>min_count=1</code> vào <code>sum</code> để trả giá trị thiếu."
    ],
    [
     "<code>groupby</code> fills missing numeric cells with <code>0</code> before grouping; pass <code>dropna=False</code> to <code>groupby</code> so <code>DN</code>'s sum becomes <code>&lt;NA&gt;</code>.",
     "<code>groupby</code> tự điền <code>0</code> vào ô số bị thiếu trước khi gom; hãy thêm <code>dropna=False</code> vào <code>groupby</code> để tổng của <code>DN</code> thành <code>&lt;NA&gt;</code>."
    ],
    [
     "Nullable <code>Int64</code> converts <code>&lt;NA&gt;</code> to <code>0</code> during aggregation; cast the column back to <code>float64</code> so <code>sum()</code> returns <code>NaN</code> automatically.",
     "Kiểu <code>Int64</code> tự đổi <code>&lt;NA&gt;</code> thành <code>0</code> khi tổng hợp; hãy ép cột về <code>float64</code> để <code>sum()</code> tự động trả về <code>NaN</code>."
    ],
    [
     "<code>count</code> includes missing rows while <code>size</code> excludes them; replace <code>sum</code> with <code>mean</code> so pandas omits <code>DN</code> from the report.",
     "<code>count</code> đếm cả dòng thiếu còn <code>size</code> thì bỏ qua; hãy thay <code>sum</code> bằng <code>mean</code> để pandas tự loại <code>DN</code> khỏi báo cáo."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In pandas, <code>sum()</code> ignores missing values and returns <code>0</code> when zero non-missing values remain—even for <code>float64</code>—so <code>DN</code> looks like zero revenue instead of unknown. Comparing <code>count</code> (non-missing) against <code>size</code> (all rows) exposes the gap, and <code>.sum(min_count=1)</code> returns <code>&lt;NA&gt;</code>/<code>NaN</code> when a group has no present values. <code>dropna=False</code> on <code>groupby</code> only keeps rows whose grouping key (<code>city</code>) is missing.",
   "gtVi": "Trong pandas, <code>sum()</code> bỏ qua ô thiếu và trả về <code>0</code> khi không còn giá trị hợp lệ nào—kể cả với <code>float64</code>—nên <code>DN</code> trông như doanh thu bằng 0 thay vì chưa rõ. So <code>count</code> (ô có giá trị) với <code>size</code> (mọi dòng) sẽ lộ chỗ thiếu, còn <code>.sum(min_count=1)</code> trả về <code>&lt;NA&gt;</code>/<code>NaN</code> khi cả nhóm trống. Tham số <code>dropna=False</code> của <code>groupby</code> chỉ dùng để giữ các dòng thiếu tên nhóm (<code>city</code>)."
  },
  {
   "ch": 10,
   "nguon": "py-10-4-sang-ai",
   "en": "A support helper matches customer questions against three FAQ vectors using cosine similarity:<pre><code>def answer(question: np.ndarray) -&gt; str:\n    length = np.linalg.norm(vectors, axis=1) * np.linalg.norm(question)\n    closeness = vectors @ question / length\n    return texts[closeness.argmax()]</code></pre>When a customer asks an off-topic question like \"How is the weather today?\", what does this function do, and how should you improve it?",
   "vi": "Một hàm hỗ trợ khách hàng so câu hỏi với ba vector FAQ bằng độ tương đồng cosin:<pre><code>def answer(question: np.ndarray) -&gt; str:\n    length = np.linalg.norm(vectors, axis=1) * np.linalg.norm(question)\n    closeness = vectors @ question / length\n    return texts[closeness.argmax()]</code></pre>Khi khách hỏi một câu lạc đề như \"Hôm nay thời tiết thế nào?\", hàm này sẽ làm gì và nên sửa ra sao?",
   "pa": [
    [
     "<code>argmax()</code> still picks a FAQ and gives a confident wrong answer; add a threshold <code>limit</code> and return <code>None</code> below it.",
     "<code>argmax()</code> vẫn chọn một FAQ rồi trả lời sai đầy tự tin; hãy thêm ngưỡng <code>limit</code> và trả <code>None</code> nếu dưới ngưỡng."
    ],
    [
     "<code>closeness</code> contains only <code>NaN</code> for off-topic vectors and <code>argmax()</code> raises <code>ValueError</code>; wrap the division in <code>np.nan_to_num</code>.",
     "<code>closeness</code> chỉ chứa <code>NaN</code> với vector lạc đề và <code>argmax()</code> sẽ ném <code>ValueError</code>; hãy bọc phép chia trong <code>np.nan_to_num</code>."
    ],
    [
     "Cosine similarity automatically returns <code>0</code> when the question shares no exact words with the FAQs, so check <code>if closeness.max() == 0</code>.",
     "Độ tương đồng cosin tự trả về <code>0</code> khi câu hỏi không trùng từ nào với FAQ, nên chỉ cần kiểm <code>if closeness.max() == 0</code>."
    ],
    [
     "Switching <code>axis=1</code> to <code>axis=0</code> in <code>np.linalg.norm</code> filters out off-topic vectors.",
     "Đổi <code>axis=1</code> sang <code>axis=0</code> trong <code>np.linalg.norm</code> sẽ tự lọc vector lạc đề."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>argmax()</code> always returns an index—even if every FAQ has a mediocre similarity like <code>0.6</code>—so the bot gives an irrelevant answer in a confident tone, which hurts trust more than saying \"I don't know\". Checking <code>closeness[best] &gt;= limit</code> (e.g., <code>0.8</code>) lets you return <code>None</code> and hand off cleanly; cosine similarity works on semantic vectors even when zero words overlap, so it rarely equals 0.",
   "gtVi": "<code>argmax()</code> lúc nào cũng trả ra một chỉ số—kể cả khi mọi FAQ chỉ đạt điểm thấp như <code>0,6</code>—nên bot sẽ trả lời trật lất với giọng đầy tự tin, làm mất lòng tin hơn hẳn việc báo \"tôi không biết\". Kiểm tra <code>closeness[best] &gt;= limit</code> (ví dụ <code>0,8</code>) giúp trả về <code>None</code> để chuyển người xử lý; độ tương đồng cosin tính trên vector ngữ nghĩa nên hiếm khi bằng đúng 0 dù không trùng từ."
  },
  {
   "ch": 10,
   "nguon": "py-10-5-sql",
   "en": "You run this SQLite query in Python 3.15:<pre><code>db.execute(\"SELECT amount FROM orders WHERE code = ?\", (\"SM-1\"))</code></pre>What happens at runtime, and how do you fix it?",
   "vi": "Bạn chạy câu truy vấn SQLite sau trong Python 3.15:<pre><code>db.execute(\"SELECT amount FROM orders WHERE code = ?\", (\"SM-1\"))</code></pre>Chuyện gì xảy ra lúc chạy, và sửa thế nào?",
   "pa": [
    [
     "Raises <code>ProgrammingError</code> (4 bindings for 1 placeholder) because <code>(\"SM-1\")</code> is a string; pass <code>(\"SM-1\",)</code> or <code>[\"SM-1\"]</code>.",
     "Ném <code>ProgrammingError</code> (4 giá trị cho 1 dấu hỏi) vì <code>(\"SM-1\")</code> là chuỗi; hãy truyền <code>(\"SM-1\",)</code> hoặc <code>[\"SM-1\"]</code>."
    ],
    [
     "Returns <code>None</code> silently because SQLite expects the <code>%s</code> placeholder instead of <code>?</code> when matching a <code>TEXT</code> column.",
     "Trả về <code>None</code> trong im lặng vì SQLite đòi chỗ giữ giá trị <code>%s</code> thay cho <code>?</code> khi so khớp với cột kiểu <code>TEXT</code>."
    ],
    [
     "Opens a SQL injection hole because parentheses around <code>\"SM-1\"</code> bypass parameter binding; switch to <code>:code</code> named syntax.",
     "Mở ra lỗ hổng SQL injection vì cặp ngoặc quanh <code>\"SM-1\"</code> bỏ qua cơ chế tham số; hãy đổi sang dạng đặt tên <code>:code</code>."
    ],
    [
     "Runs cleanly and returns the matching row, because <code>db.execute</code> wraps a single string argument into a 1-element tuple automatically.",
     "Chạy bình thường và trả về dòng khớp, vì <code>db.execute</code> tự động bọc một đối số chuỗi đơn lẻ thành tuple một phần tử."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Python, <code>(\"SM-1\")</code> without a trailing comma is just the string <code>\"SM-1\"</code>, which is an iterable of 4 characters—so <code>sqlite3</code> raises <code>ProgrammingError: Incorrect number of bindings supplied. The current statement uses 1, and there are 4 supplied.</code> Writing <code>(\"SM-1\",)</code> or a list <code>[\"SM-1\"]</code> fixes it cleanly (<code>%s</code> is for <code>psycopg</code>, not <code>sqlite3</code>).",
   "gtVi": "Trong Python, <code>(\"SM-1\")</code> không có dấu phẩy chỉ là chuỗi <code>\"SM-1\"</code> gồm 4 ký tự có thể duyệt qua, nên <code>sqlite3</code> ném <code>ProgrammingError</code> báo câu lệnh dùng 1 tham số nhưng lại đưa vào 4. Viết thành <code>(\"SM-1\",)</code> hoặc dùng list <code>[\"SM-1\"]</code> sẽ tránh hẳn cái bẫy này (còn <code>%s</code> là của <code>psycopg</code>, không phải <code>sqlite3</code>)."
  },
  {
   "ch": 11,
   "nguon": "py-11-1-thiet-ke-cong-cu",
   "en": "Before coding a company CLI that compares daily Vietnam delivery counts against a public historical weather API, your manual probe script reveals two things: daily rainfall totals default to UTC unless a <code>timezone</code> parameter is sent, and the free tier's terms allow non-commercial use only, while the data itself is licensed CC BY 4.0 (attribution required). What must you do before shipping?",
   "vi": "Trước khi viết công cụ CLI cho công ty để so đơn giao hàng hằng ngày ở Việt Nam với một API thời tiết quá khứ công khai, script thử tay cho thấy hai điều: tổng lượng mưa ngày mặc định tính theo UTC trừ khi truyền tham số <code>timezone</code>, và điều khoản của gói miễn phí chỉ cho dùng phi thương mại, còn dữ liệu thì theo giấy phép CC BY 4.0 (phải ghi nguồn). Bạn phải làm gì trước khi đưa công cụ vào dùng thật?",
   "pa": [
    [
     "Pass <code>timezone=\"Asia/Ho_Chi_Minh\"</code> to align daily rainfall with local dates, and use a paid commercial plan or allowed source with README attribution.",
     "Gửi <code>timezone=\"Asia/Ho_Chi_Minh\"</code> để ngày mưa khớp giờ Việt Nam, và dùng gói thương mại trả phí hoặc nguồn được phép kèm ghi nguồn ở README."
    ],
    [
     "Keep UTC in the API call and add 7 hours to the date column in pandas, and keep the free tier since an internal CLI is not sold to external buyers.",
     "Cứ gọi theo UTC rồi cộng thêm 7 giờ vào cột ngày trong pandas, và tiếp tục dùng bản miễn phí vì CLI nội bộ không bán ra ngoài công ty."
    ],
    [
     "Pass <code>timezone=\"Asia/Ho_Chi_Minh\"</code> in the request, and omit the attribution line from <code>README.md</code> because raw JSON weather numbers are not licensed.",
     "Truyền <code>timezone=\"Asia/Ho_Chi_Minh\"</code> vào request, còn phần ghi tên nguồn thì bỏ qua trong <code>README.md</code> vì số liệu thời tiết dạng JSON không chịu ràng buộc giấy phép."
    ],
    [
     "Leave <code>timezone</code> unset so cache files stay portable across servers in any region, and document a <code>--non-commercial</code> flag in the CLI help text.",
     "Không truyền <code>timezone</code> để tệp đệm dùng chung được trên nhiều máy chủ khác vùng, và thêm cờ <code>--non-commercial</code> vào phần hướng dẫn CLI."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Daily totals are already summed by midnight boundaries on the server, so adding 7 hours later in pandas cannot fix a 7-hour shift in which hours belong to each day—you must pass <code>timezone=\"Asia/Ho_Chi_Minh\"</code> at query time. Likewise, internal company operations count as commercial use, so you need a commercial plan (or an alternative permitted source) and clear attribution in <code>README.md</code>.",
   "gtVi": "Tổng lượng mưa ngày đã được máy chủ cộng gộp theo mốc nửa đêm rồi, nên cộng 7 giờ sau đó trong pandas không thể sửa lại ranh giới giờ mưa của từng ngày—bắt buộc phải gửi <code>timezone=\"Asia/Ho_Chi_Minh\"</code> ngay lúc gọi API. Tương tự, dùng cho vận hành nội bộ công ty vẫn là mục đích thương mại nên cần gói trả phí (hoặc nguồn khác được phép) và ghi rõ nguồn trong <code>README.md</code>."
  },
  {
   "ch": 11,
   "nguon": "py-11-2-xay-dung-goi-api",
   "en": "Review this simplified caching logic in <code>load_city()</code>:<pre><code>saved = cache / f\"{city.code}_{start}_{end}.json\"\nif saved.exists():\n    return parse(saved.read_bytes(), asked)\nanswer = await client.get(\"/v1/archive\", params=params)\nanswer.raise_for_status()\nsaved.write_bytes(answer.content)\nreturn parse(answer.content, asked)</code></pre>What goes wrong if the API returns HTTP <code>200</code> with an HTML maintenance page, and how do you fix it?",
   "vi": "Xem đoạn lưu đệm rút gọn trong <code>load_city()</code> sau:<pre><code>saved = cache / f\"{city.code}_{start}_{end}.json\"\nif saved.exists():\n    return parse(saved.read_bytes(), asked)\nanswer = await client.get(\"/v1/archive\", params=params)\nanswer.raise_for_status()\nsaved.write_bytes(answer.content)\nreturn parse(answer.content, asked)</code></pre>Chuyện gì hỏng nếu API trả mã <code>200</code> kèm trang HTML bảo trì, và sửa thế nào?",
   "pa": [
    [
     "The HTML page is cached and breaks every future run; validate with <code>parse()</code> before writing via <code>.part</code> and re-fetch damaged cache files.",
     "Trang HTML bị lưu đệm rồi làm hỏng mọi lượt chạy sau; hãy kiểm <code>parse()</code> trước khi ghi qua <code>.part</code> và hỏi lại nếu tệp đệm hỏng."
    ],
    [
     "<code>answer.raise_for_status()</code> blocks the HTML page because its content type is not JSON, so nothing is written and only coordinates are missing from the filename.",
     "<code>answer.raise_for_status()</code> sẽ chặn trang HTML vì kiểu nội dung không phải JSON, nên không có gì bị ghi và chỉ cần thêm toạ độ vào tên tệp đệm."
    ],
    [
     "The current run finishes with empty rain values, while the next run overwrites the bad file automatically because <code>write_bytes</code> replaces existing files.",
     "Lượt hiện tại vẫn chạy xong với lượng mưa trống, còn lượt sau tự ghi đè tệp hỏng vì <code>write_bytes</code> luôn ghi đè tệp đã có sẵn."
    ],
    [
     "<code>saved.read_bytes()</code> raises <code>UnicodeDecodeError</code> on HTML only on Windows; switch to <code>saved.write_text(answer.text)</code> to avoid caching broken pages.",
     "<code>saved.read_bytes()</code> chỉ ném <code>UnicodeDecodeError</code> với HTML trên Windows; hãy đổi sang <code>saved.write_text(answer.text)</code> để tránh lưu đệm trang lỗi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>raise_for_status()</code> only checks the HTTP status code, so a 200 HTML page passes right through and gets written to disk before <code>parse()</code> rejects it—and on every later run, <code>saved.exists()</code> is <code>True</code> so it keeps re-reading the broken HTML instead of calling the API. Always validate with <code>parse()</code> before writing (via <code>.part</code> + <code>os.replace</code>), catch <code>ValueError</code> on cache read to re-fetch damaged files, and include coordinates in the cache key.",
   "gtVi": "<code>raise_for_status()</code> chỉ kiểm tra mã trạng thái HTTP nên trang HTML mã 200 đi lọt và bị ghi xuống đĩa trước khi <code>parse()</code> từ chối; từ lượt sau trở đi, <code>saved.exists()</code> luôn đúng nên chương trình cứ đọc lại trang HTML hỏng mà không gọi API nữa. Luôn kiểm bằng <code>parse()</code> trước khi ghi (qua <code>.part</code> + <code>os.replace</code>), bắt <code>ValueError</code> khi đọc đệm để hỏi lại nếu tệp hỏng, và đưa cả toạ độ vào tên tệp đệm."
  },
  {
   "ch": 11,
   "nguon": "py-11-3-xu-ly-pandas",
   "en": "In <code>rainlate</code>, <code>read_table()</code> reads the input CSV like this before passing it to <code>check()</code>, which reports bad rows as <code>n + 2</code> for <code>n in table.index[~good]</code>:<pre><code>raw = pd.read_csv(\n    path, sep=\";\", dtype=str, keep_default_na=False,\n    skip_blank_lines=False, encoding=\"utf-8-sig\",\n).fillna(\"\")\nreturn check(raw[(raw != \"\").any(axis=\"columns\")])</code></pre>Why disable <code>skip_blank_lines</code> during reading only to filter out empty rows on the very next line?",
   "vi": "Trong <code>rainlate</code>, hàm <code>read_table()</code> đọc tệp CSV đầu vào như sau trước khi chuyển sang <code>check()</code>, nơi các dòng lỗi được báo theo công thức <code>n + 2</code> với <code>n in table.index[~good]</code>:<pre><code>raw = pd.read_csv(\n    path, sep=\";\", dtype=str, keep_default_na=False,\n    skip_blank_lines=False, encoding=\"utf-8-sig\",\n).fillna(\"\")\nreturn check(raw[(raw != \"\").any(axis=\"columns\")])</code></pre>Vì sao lại tắt <code>skip_blank_lines</code> lúc đọc rồi ngay dòng sau lại tự lọc bỏ các dòng trống?",
   "pa": [
    [
     "It keeps each row's original file offset in <code>raw.index</code> so <code>n + 2</code> reports the exact CSV line number despite blank lines.",
     "Giữ nguyên vị trí gốc của từng dòng trong <code>raw.index</code> để <code>n + 2</code> báo đúng số dòng thật trong tệp CSV dù có dòng trống."
    ],
    [
     "Because default <code>skip_blank_lines=True</code> raises <code>EmptyDataError</code> whenever a CSV file has a blank line between two valid rows.",
     "Vì mặc định <code>skip_blank_lines=True</code> sẽ ném <code>EmptyDataError</code> mỗi khi tệp CSV có một dòng trống chen giữa hai dòng hợp lệ."
    ],
    [
     "Because filtering rows on the next line resets <code>raw.index</code> to <code>0, 1, 2, ...</code> so <code>check()</code> can compare columns much faster.",
     "Vì thao tác lọc dòng ở dòng kế tiếp tự đặt lại <code>raw.index</code> về <code>0, 1, 2, ...</code> giúp <code>check()</code> so sánh các cột nhanh hơn."
    ],
    [
     "Because <code>keep_default_na=False</code> only takes effect when paired with <code>skip_blank_lines=False</code>; otherwise empty cells still become <code>NaN</code>.",
     "Vì <code>keep_default_na=False</code> chỉ có tác dụng khi đi kèm <code>skip_blank_lines=False</code>; nếu không pandas vẫn biến ô trống thành <code>NaN</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With default <code>skip_blank_lines=True</code>, line 4 of a CSV with a blank line 3 gets index <code>1</code> instead of <code>2</code>, so <code>n + 2</code> points the user at the blank line 3. Reading with <code>skip_blank_lines=False</code> and boolean-filtering afterward keeps the original index labels intact (filtering does not reset the index), so <code>check()</code> names the true line number.",
   "gtVi": "Nếu để mặc định <code>skip_blank_lines=True</code>, dòng 4 của tệp có dòng 3 bỏ trống sẽ mang chỉ mục <code>1</code> thay vì <code>2</code>, khiến <code>n + 2</code> chỉ nhầm vào dòng trống số 3. Đọc với <code>skip_blank_lines=False</code> rồi lọc bằng mặt nạ giữ nguyên nhãn chỉ mục gốc (phép lọc không reset index), nhờ vậy <code>check()</code> báo đúng số dòng thật cho người sửa tệp."
  },
  {
   "ch": 11,
   "nguon": "py-11-4-test-va-tong-ket",
   "en": "All 40 tests for your weather CLI use <code>httpx.MockTransport</code> with hand-written JSON dictionaries and pass in CI. One morning the real CLI fails for every city with <code>unexpected answer</code> even though nobody touched your code. What blind spot did the test suite have, and what two practices address it?",
   "vi": "Cả 40 bài test của công cụ CLI thời tiết đều dùng <code>httpx.MockTransport</code> với các dict JSON tự viết tay và chạy xanh trên CI. Một sáng công cụ chạy thật báo lỗi <code>unexpected answer</code> cho mọi thành phố dù không ai sửa mã. Bộ test đã có điểm mù nào, và hai thói quen nào khắc phục được?",
   "pa": [
    [
     "Invented mocks only test your assumptions and miss schema changes; add a recorded real response test and probe the live API regularly.",
     "Mock tự viết chỉ kiểm giả định của bạn nên lọt lỗi đổi định dạng; hãy thêm test dùng bản ghi thật và định kỳ gọi thử API thật."
    ],
    [
     "<code>httpx.MockTransport</code> bypasses Pydantic validation completely; replace it with <code>monkeypatch.setattr</code> on <code>httpx.AsyncClient.get</code> so models run in tests.",
     "<code>httpx.MockTransport</code> bỏ qua bước kiểm Pydantic hoàn toàn; hãy thay bằng <code>monkeypatch.setattr</code> lên <code>httpx.AsyncClient.get</code> để model chạy trong test."
    ],
    [
     "Unit tests must always hit the live API on every CI commit, so drop <code>MockTransport</code> and call the real server.",
     "Unit test phải gọi API thật ở mọi commit CI, nên hãy bỏ <code>MockTransport</code> và gọi thẳng máy chủ thật."
    ],
    [
     "<code>MockTransport</code> only supports synchronous <code>httpx.Client</code>; switch to a local <code>ThreadingHTTPServer</code> for all 40 tests to detect external API schema changes.",
     "<code>MockTransport</code> chỉ hỗ trợ <code>httpx.Client</code> đồng bộ; hãy đổi cả 40 test sang <code>ThreadingHTTPServer</code> nội bộ để phát hiện thay đổi schema bên ngoài."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Fast offline tests with <code>MockTransport</code> are essential for testing error paths, but invented JSON fixtures never notice when a third-party service renames a field or alters its structure. Keeping a parsing test against a real recorded response plus running an occasional live probe (e.g., monthly or on request) catches schema drift without making every CI run slow and flaky.",
   "gtVi": "Test ngoại tuyến với <code>MockTransport</code> rất cần để thử các ca lỗi thật nhanh, nhưng JSON tự bịa sẽ không bao giờ hay biết khi dịch vụ bên ngoài đổi tên trường hoặc đổi cấu trúc. Giữ một test đọc từ bản ghi câu trả lời thật kết hợp chạy thử dịch vụ thật định kỳ (ví dụ mỗi tháng hoặc khi cần) sẽ bắt được lệch định dạng mà không làm CI chậm và chập chờn."
  },
  {
   "ch": 12,
   "nguon": "py-12-2-doc-gom",
   "en": "Under \"last write wins\", two files sit in <code>in/</code>: <code>HN_2026-12-22.csv</code> (arrived at 06:00) and a corrected download <code>HN_2026-12-22 (1).csv</code> (arrived at 06:15). Your collector iterates over <code>sorted(inbox.iterdir(), key=lambda p: p.name)</code>. What goes wrong, and how do you fix it?",
   "vi": "Theo luật \"tệp tới sau cùng được tính\", trong <code>in/</code> có hai tệp: <code>HN_2026-12-22.csv</code> (tới lúc 06:00) và bản sửa <code>HN_2026-12-22 (1).csv</code> (tới lúc 06:15). Trình thu gom duyệt theo <code>sorted(inbox.iterdir(), key=lambda p: p.name)</code>. Chuyện gì bị sai, và sửa thế nào?",
   "pa": [
    [
     "Space (32) sorts before dot (46), so <code>(1).csv</code> runs first and gets overwritten by the older file; sort by <code>(st_mtime, name)</code>.",
     "Dấu cách (32) đứng trước dấu chấm (46) nên tệp <code>(1).csv</code> chạy trước rồi bị tệp cũ đè; hãy sắp theo <code>(st_mtime, name)</code>."
    ],
    [
     "Sorting by name fails only because the filename regex rejects spaces in <code>(1)</code>; rename files in <code>in/</code> before sorting alphabetically.",
     "Sắp theo tên chỉ hỏng vì regex từ chối dấu cách trong <code>(1)</code>; chỉ cần đổi tên tệp trong <code>in/</code> rồi tiếp tục sắp theo bảng chữ cái."
    ],
    [
     "<code>sorted</code> processes <code>HN_2026-12-22.csv</code> first because shorter names always sort earlier, so only descending order (<code>reverse=True</code>) is needed.",
     "<code>sorted</code> xử lý <code>HN_2026-12-22.csv</code> trước vì tên ngắn hơn luôn đứng trước, nên chỉ cần đảo ngược bằng <code>reverse=True</code>."
    ],
    [
     "Both files fail with a duplicate-key error in SQLite because they share the same branch and date; delete the older file before calling <code>state.take()</code>.",
     "Cả hai tệp đều văng lỗi trùng khoá chính trong SQLite vì cùng chi nhánh và cùng ngày; cần xoá tệp cũ trước khi gọi <code>state.take()</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Python compares strings character by character using Unicode/ASCII code points: at index 13, <code>' '</code> (32) is smaller than <code>'.'</code> (46), so <code>\"HN_2026-12-22 (1).csv\" &lt; \"HN_2026-12-22.csv\"</code> is <code>True</code>. Processing by filename therefore applies the newer correction first and immediately overwrites it with the stale file; sorting by modification time <code>(p.stat().st_mtime, p.name)</code> ensures the newer arrival wins.",
   "gtVi": "Python so sánh chuỗi từng ký tự theo mã ASCII/Unicode: ở vị trí thứ 13, dấu cách <code>' '</code> (32) nhỏ hơn dấu chấm <code>'.'</code> (46) nên <code>\"HN_2026-12-22 (1).csv\" &lt; \"HN_2026-12-22.csv\"</code> là <code>True</code>. Duyệt theo tên tệp khiến bản sửa mới được nạp trước rồi lập tức bị tệp cũ đè lên; sắp xếp theo giờ sửa <code>(p.stat().st_mtime, p.name)</code> mới bảo đảm bản tới sau thắng."
  },
  {
   "ch": 12,
   "nguon": "py-12-3-bao-cao-excel",
   "en": "On a Windows office PC, accounting already has <code>COD_2026-12-22.xlsx</code> open in Excel when a corrected branch file triggers an 08:00 re-run. Your report writer saves the workbook to <code>COD_2026-12-22.xlsx.part</code> and calls <code>os.replace(part, target)</code>. What happens, and how should the program handle it?",
   "vi": "Trên máy tính Windows ở văn phòng, kế toán đang mở sẵn <code>COD_2026-12-22.xlsx</code> trong Excel thì một tệp sửa từ chi nhánh kích hoạt lượt chạy lại lúc 08:00. Hàm ghi báo cáo lưu sổ tính vào <code>COD_2026-12-22.xlsx.part</code> rồi gọi <code>os.replace(part, target)</code>. Chuyện gì xảy ra, và chương trình nên xử lý thế nào?",
   "pa": [
    [
     "Windows raises <code>PermissionError</code> on the locked file; catch it and replace into <code>COD_2026-12-22_new.xlsx</code> instead.",
     "Windows ném <code>PermissionError</code> do tệp đang bị khoá; hãy bắt lỗi đó và đổi tên <code>.part</code> thành <code>COD_2026-12-22_new.xlsx</code>."
    ],
    [
     "<code>os.replace</code> succeeds silently on Windows and refreshes the open Excel window in place without leaving any temporary file behind.",
     "<code>os.replace</code> vẫn thành công âm thầm trên Windows và tự làm mới cửa sổ Excel đang mở mà không để sót tệp tạm nào."
    ],
    [
     "<code>book.save(part)</code> corrupts the open <code>COD_2026-12-22.xlsx</code> file; save directly to <code>target</code> without a <code>.part</code> file to avoid locking conflicts.",
     "<code>book.save(part)</code> làm hỏng tệp <code>COD_2026-12-22.xlsx</code> đang mở; hãy lưu thẳng vào <code>target</code> không qua tệp <code>.part</code> để tránh xung đột khoá."
    ],
    [
     "<code>os.replace</code> waits until accounting closes Excel, so add a <code>timeout=30</code> argument to <code>os.replace</code> to prevent the scheduled job from hanging.",
     "<code>os.replace</code> đứng chờ tới khi kế toán đóng Excel, nên hãy thêm tham số <code>timeout=30</code> vào <code>os.replace</code> để tác vụ định kỳ không bị treo."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unlike macOS/Linux where renaming over an open file works, Windows forbids replacing a file currently locked by Excel and raises <code>PermissionError</code>. Catching <code>PermissionError</code> and atomically moving <code>.part</code> to <code>COD_2026-12-22_new.xlsx</code> prevents one open spreadsheet from aborting the entire morning run (and <code>os.replace</code> takes no <code>timeout</code> argument).",
   "gtVi": "Khác với macOS/Linux nơi đổi tên đè lên tệp đang mở vẫn chạy, Windows cấm thay thế tệp đang bị Excel khoá và ném <code>PermissionError</code>. Bắt <code>PermissionError</code> rồi đổi tên tệp <code>.part</code> sang <code>COD_2026-12-22_new.xlsx</code> giúp một tệp đang mở không làm hỏng cả buổi sáng (và <code>os.replace</code> không có tham số <code>timeout</code>)."
  },
  {
   "ch": 12,
   "nguon": "py-12-4-lich-chay",
   "en": "In <code>one_day()</code>, the report is sent before the digest is saved:<pre><code>refused = mail.send(message, config.smtp, config.home / \"outbox\")\nstate.close_day(day, digest)</code></pre>A colleague suggests swapping the two lines so accounting never receives a duplicate email if the machine crashes mid-run. Why does the program keep <code>mail.send</code> first?",
   "vi": "Trong <code>one_day()</code>, chương trình gửi thư trước rồi mới lưu mã băm báo cáo:<pre><code>refused = mail.send(message, config.smtp, config.home / \"outbox\")\nstate.close_day(day, digest)</code></pre>Đồng nghiệp đề nghị đảo hai dòng này để kế toán không bao giờ nhận hai thư giống nhau nếu máy sập giữa chừng. Vì sao chương trình vẫn để <code>mail.send</code> chạy trước?",
   "pa": [
    [
     "If <code>close_day</code> ran first and <code>mail.send</code> crashed, SQLite would mark it sent and future runs would silently skip it.",
     "Nếu <code>close_day</code> chạy trước rồi <code>mail.send</code> lỗi hay sập, SQLite đã ghi nhận đã gửi nên các lượt sau lặng lẽ bỏ qua."
    ],
    [
     "Because <code>state.close_day</code> deletes the generated Excel file from <code>reports/</code>, so calling it before <code>mail.send</code> leaves no attachment to send.",
     "Vì <code>state.close_day</code> xoá tệp Excel vừa tạo trong <code>reports/</code>, nên gọi trước <code>mail.send</code> sẽ làm mất tệp đính kèm cần gửi."
    ],
    [
     "Because <code>smtplib</code> requires an open SQLite transaction while sending, so closing the day first breaks the SMTP TLS handshake.",
     "Vì <code>smtplib</code> cần một giao dịch SQLite đang mở trong lúc gửi thư, nên đóng ngày trước sẽ làm đứt quá trình bắt tay TLS của SMTP."
    ],
    [
     "Swapping them only matters when <code>smtp</code> is empty; with a real mail server, <code>close_day</code> automatically rolls back if <code>mail.send</code> raises.",
     "Đảo thứ tự chỉ ảnh hưởng khi để trống <code>smtp</code>; với máy chủ thư thật, <code>close_day</code> sẽ tự động rollback nếu <code>mail.send</code> ném lỗi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>state.close_day</code> commits its own SQLite transaction immediately, so it does not roll back if a later <code>mail.send</code> raises or power fails. That leaves a digest recorded for a mail that never went out, silently dropping the report forever; keeping <code>mail.send</code> first means a crash in the tiny gap at worst sends a duplicate report on the next run, which is far safer for daily reporting.",
   "gtVi": "<code>state.close_day</code> commit giao dịch SQLite của chính nó ngay lập tức, nên nó không tự rollback nếu dòng <code>mail.send</code> phía sau ném lỗi hay mất điện. Khi đó hệ thống lưu dấu là đã gửi cho một lá thư chưa hề đi, làm mất hẳn báo cáo; để <code>mail.send</code> trước nghĩa là sự cố đúng khe hở nhỏ đó cùng lắm chỉ gửi lặp một thư ở lượt sau, an toàn hơn nhiều cho báo cáo hằng ngày."
  },
  {
   "ch": 12,
   "nguon": "py-12-5-van-hanh-ban-giao",
   "en": "You are preparing a scheduled reporting tool for handover and a future Python upgrade. Which TWO operational practices are correct? (Choose TWO)",
   "vi": "Bạn đang chuẩn bị bàn giao một công cụ báo cáo chạy định kỳ và lên kế hoạch nâng cấp Python sau này. Hai thực hành vận hành nào dưới đây là đúng? (Chọn HAI)",
   "pa": [
    [
     "Compare old and new Excel files up to <code>max(old.max_row, new.max_row)</code> and <code>max_column</code> so extra rows or columns are caught.",
     "So báo cáo Excel cũ và mới tới <code>max(old.max_row, new.max_row)</code> và <code>max_column</code> để không bỏ lọt dòng hay cột mới thêm."
    ],
    [
     "On heartbeat failure, log only <code>type(e).__name__</code> instead of the full error so the secret <code>heartbeat_url</code> never leaks into logs.",
     "Khi gọi nhịp tim hỏng, chỉ ghi <code>type(e).__name__</code> thay vì cả câu lỗi để không làm lộ địa chỉ bí mật <code>heartbeat_url</code> vào nhật ký."
    ],
    [
     "Make the <code>doctor</code> self-check exit immediately on the first missing environment variable or permission failure so operators see shorter output.",
     "Cho lệnh tự kiểm <code>doctor</code> dừng ngay ở biến môi trường hoặc lỗi quyền đầu tiên bị thiếu để người vận hành nhìn đầu ra gọn hơn."
    ],
    [
     "Log every driver's COD amount and customer names at <code>INFO</code> level without log rotation so support engineers always have complete audit history.",
     "Ghi toàn bộ số tiền COD của tài xế và tên khách hàng ở mức <code>INFO</code> và tắt xoay vòng log để kỹ sư hỗ trợ luôn có đủ lịch sử."
    ],
    [
     "Once <code>pytest</code> passes on the new Python version, switch production over immediately because green unit tests guarantee identical results on real files.",
     "Hễ <code>pytest</code> chạy xanh trên bản Python mới là chuyển thẳng sang chạy thật ngay, vì unit test xanh bảo đảm kết quả giống hệt trên tệp thật."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Iterating only up to the smaller sheet's dimensions misses extra rows or columns added by a regression, and logging raw HTTP exception messages can print the secret heartbeat URL into logs that get pasted into tickets. Meanwhile, <code>doctor</code> should check and report all missing prerequisites in one run, logs must rotate and avoid personal/financial data, and upgrades should be verified on past real days plus parallel runs.",
   "gtVi": "Chỉ duyệt theo kích thước bảng nhỏ hơn sẽ bỏ lọt dòng hoặc cột dư do lỗi bản mới, còn ghi nguyên nội dung ngoại lệ HTTP có thể in lộ địa chỉ nhịp tim bí mật vào log vốn hay bị chép vào ticket. Trong khi đó, <code>doctor</code> cần kiểm tra và báo đủ mọi thứ còn thiếu trong một lần chạy, log phải xoay vòng và tránh dữ liệu nhạy cảm, còn nâng cấp cần so lại trên nhiều ngày thật và chạy song song trước khi cắt chuyển."
  }
 ],
 "lap_trinh": []
});
