/**
 * Python: đề PT1. Soạn 25/12/2026 từ bài học của khoá (chương 0 tới 4), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/PYTHON-PT1.mjs --apply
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
 "loai": "PT",
 "thuTu": 1,
 "ma": "PT1",
 "tu": 0,
 "den": 4,
 "tenEn": "Python Foundations: Types, Functions, Collections, and OOP",
 "tenVi": "Nền tảng Python: Kiểu dữ liệu, Hàm, Cấu trúc dữ liệu và OOP",
 "moTaEn": "This exam tests practical Python 3.15 skills from Chapters 0 to 4, focusing on real-world traps for developers coming from JavaScript or Java. It covers environment setup, core types, control flow, functions and scope, collections, generators, classes, dataclasses, dunder methods, and Pydantic validation.",
 "moTaVi": "Đề thi kiểm tra kỹ năng Python 3.15 thực chiến từ Chương 0 đến Chương 4, tập trung vào các lỗi hay gặp khi chuyển từ JavaScript hoặc Java sang. Phạm vi gồm môi trường chạy, kiểu dữ liệu, điều khiển luồng, hàm và phạm vi biến, cấu trúc dữ liệu, generator, class, dataclass, dunder method và kiểm dữ liệu bằng Pydantic.",
 "cau": [
  {
   "ch": 0,
   "nguon": "py-0-1-cai-dat",
   "en": "You created <code>.venv</code>, activated it in your terminal, and installed <code>pydantic</code>. Running <code>python3 app.py</code> in the terminal succeeds, yet VS Code underlines <code>import pydantic</code> in red and autocomplete does not work. What is the direct fix?",
   "vi": "Bạn tạo <code>.venv</code>, bật môi trường ảo trong terminal và cài <code>pydantic</code>. Chạy <code>python3 app.py</code> ở terminal thì ổn, nhưng VS Code vẫn gạch đỏ dòng <code>import pydantic</code> và không gợi ý code. Cách xử lý trực tiếp là gì?",
   "pa": [
    [
     "Select the Python interpreter inside <code>.venv</code> in VS Code.",
     "Chọn lại Python interpreter nằm trong thư mục <code>.venv</code> trên VS Code."
    ],
    [
     "Install <code>pydantic</code> globally with <code>sudo pip install</code> so the editor sees it.",
     "Cài <code>pydantic</code> toàn cục bằng <code>sudo pip install</code> để trình soạn thảo thấy."
    ],
    [
     "Commit the <code>.venv</code> folder into Git and reload the VS Code window.",
     "Commit thư mục <code>.venv</code> vào Git rồi tải lại cửa sổ VS Code."
    ],
    [
     "Rename <code>app.py</code> to <code>pydantic.py</code> so imports resolve in the project root.",
     "Đổi tên <code>app.py</code> thành <code>pydantic.py</code> để import tìm thấy ở gốc dự án."
    ]
   ],
   "so_dung": 1,
   "gtEn": "VS Code selects its own Python interpreter independently of the terminal's active shell, so pointing it to the interpreter inside <code>.venv</code> resolves the red underline. Running <code>sudo pip install</code> is dangerous because it writes third-party packages into the OS Python with administrator privileges instead of keeping dependencies isolated.",
   "gtVi": "VS Code chọn Python interpreter độc lập với shell đang mở ở terminal, nên chỉ cần trỏ trình soạn thảo về bản Python trong <code>.venv</code> là hết gạch đỏ. Chạy <code>sudo pip install</code> là bẫy nguy hiểm vì nó ghi gói bên ngoài thẳng vào Python của hệ điều hành bằng quyền quản trị."
  },
  {
   "ch": 0,
   "nguon": "py-0-2-script-dau-tien",
   "en": "A developer moving from Node.js writes <code>calc.py</code> with these lines:<pre><code>import sys\nqty = int(sys.argv[2])\nprice = int(sys.argv[3])\nprint(qty * price)</code></pre>They run <code>python3 calc.py 5 20000</code>. What happens?",
   "vi": "Một bạn chuyển từ Node.js viết <code>calc.py</code> như sau:<pre><code>import sys\nqty = int(sys.argv[2])\nprice = int(sys.argv[3])\nprint(qty * price)</code></pre>Khi chạy lệnh <code>python3 calc.py 5 20000</code>, chuyện gì xảy ra?",
   "pa": [
    [
     "It raises <code>IndexError</code> because <code>sys.argv</code> has only 3 elements.",
     "Báo lỗi <code>IndexError</code> vì <code>sys.argv</code> chỉ có đúng 3 phần tử."
    ],
    [
     "It prints <code>100000</code> because <code>sys.argv[0]</code> is <code>python3</code> and <code>[1]</code> is <code>calc.py</code>.",
     "In ra <code>100000</code> vì <code>sys.argv[0]</code> là <code>python3</code> và <code>[1]</code> là <code>calc.py</code>."
    ],
    [
     "It raises <code>ValueError</code> because <code>sys.argv[2]</code> contains <code>'calc.py'</code>.",
     "Báo lỗi <code>ValueError</code> vì <code>sys.argv[2]</code> đang chứa chuỗi <code>'calc.py'</code>."
    ],
    [
     "It sets <code>price</code> to <code>None</code> and raises <code>TypeError</code> on multiplication.",
     "Gán <code>price</code> bằng <code>None</code> rồi báo <code>TypeError</code> ở phép nhân."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unlike Node.js where <code>process.argv[0]</code> is the runtime and user arguments start at index 2, Python puts the script name at <code>sys.argv[0]</code> and user arguments starting at <code>sys.argv[1]</code>. Here <code>sys.argv</code> is <code>['calc.py', '5', '20000']</code>, so <code>sys.argv[3]</code> is out of range and raises <code>IndexError</code> rather than returning <code>None</code>.",
   "gtVi": "Khác với Node.js khi tham số người dùng bắt đầu từ vị trí 2, trong Python <code>sys.argv[0]</code> là tên script còn tham số bắt đầu ngay ở <code>sys.argv[1]</code>. Ở đây <code>sys.argv</code> chỉ gồm <code>['calc.py', '5', '20000']</code>, nên truy cập <code>sys.argv[3]</code> văng <code>IndexError</code> ngay chứ không trả <code>None</code> hay in ra <code>100000</code>."
  },
  {
   "ch": 0,
   "nguon": "py-0-3-js-sang-python",
   "en": "What does the following Python code print?<pre><code>a = [10, 20]\nb = a\nb = b + [30]\na.append(40)\nprint(a, b)</code></pre>",
   "vi": "Đoạn mã Python sau in ra gì?<pre><code>a = [10, 20]\nb = a\nb = b + [30]\na.append(40)\nprint(a, b)</code></pre>",
   "pa": [
    [
     "<code>[10, 20, 40] [10, 20, 30]</code>",
     "<code>[10, 20, 40] [10, 20, 30]</code>"
    ],
    [
     "<code>[10, 20, 30, 40] [10, 20, 30, 40]</code>",
     "<code>[10, 20, 30, 40] [10, 20, 30, 40]</code>"
    ],
    [
     "<code>[10, 20, 40] [10, 20, 30, 40]</code>",
     "<code>[10, 20, 40] [10, 20, 30, 40]</code>"
    ],
    [
     "<code>[10, 20, 30, 40] [10, 20, 30]</code>",
     "<code>[10, 20, 30, 40] [10, 20, 30]</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Initially <code>a</code> and <code>b</code> point to the same list, but <code>b = b + [30]</code> creates a brand-new list and rebinds <code>b</code> to it. Therefore <code>a.append(40)</code> only mutates the original list. If you had written <code>b += [30]</code> instead, it would mutate the shared list in place and both names would show <code>[10, 20, 30, 40]</code>.",
   "gtVi": "Ban đầu <code>a</code> và <code>b</code> cùng trỏ tới một list, nhưng <code>b = b + [30]</code> tạo ra list mới rồi dời nhãn <code>b</code> sang đó. Vì vậy <code>a.append(40)</code> chỉ sửa list ban đầu, không ảnh hưởng <code>b</code>. Ngược lại, nếu viết <code>b += [30]</code> thì list gốc bị sửa tại chỗ và cả hai sẽ cùng là <code>[10, 20, 30, 40]</code>."
  },
  {
   "ch": 0,
   "nguon": "py-0-3-js-sang-python",
   "en": "Given <code>order = {\"id\": 1}</code>, which TWO expressions below raise an exception at runtime in Python 3.15? (Choose TWO)",
   "vi": "Cho <code>order = {\"id\": 1}</code>. Hai biểu thức nào dưới đây gây ra ngoại lệ lúc chạy trong Python 3.15? (Chọn HAI)",
   "pa": [
    [
     "<code>\"50\" + 10</code>",
     "<code>\"50\" + 10</code>"
    ],
    [
     "<code>order[\"city\"]</code>",
     "<code>order[\"city\"]</code>"
    ],
    [
     "<code>\"5\" * 3</code>",
     "<code>\"5\" * 3</code>"
    ],
    [
     "<code>[1, 2] == [1, 2]</code>",
     "<code>[1, 2] == [1, 2]</code>"
    ],
    [
     "<code>sorted([10, 2, 9])</code>",
     "<code>sorted([10, 2, 9])</code>"
    ]
   ],
   "so_dung": 2,
   "gtEn": "Python refuses implicit string-number addition (<code>\"50\" + 10</code> raises <code>TypeError</code>) and fails loudly on missing dict keys (<code>order[\"city\"]</code> raises <code>KeyError</code>). By contrast, <code>\"5\" * 3</code> repeats the string to produce <code>'555'</code>, and <code>sorted([10, 2, 9])</code> compares numbers numerically to return <code>[2, 9, 10]</code>.",
   "gtVi": "Python không tự ép kiểu khi cộng chuỗi với số (<code>\"50\" + 10</code> ném <code>TypeError</code>) và báo lỗi ngay khi thiếu khoá trong dict (<code>order[\"city\"]</code> ném <code>KeyError</code>). Nhiều bạn hay nhầm <code>\"5\" * 3</code> sẽ lỗi, nhưng thực tế nó lặp chuỗi ra <code>'555'</code>, còn <code>sorted([10, 2, 9])</code> sắp theo số ra <code>[2, 9, 10]</code>."
  },
  {
   "ch": 1,
   "nguon": "py-1-1-kieu-du-lieu",
   "en": "A billing script switches from <code>float</code> to <code>Decimal</code> using this snippet:<pre><code>from decimal import Decimal\nprice = Decimal(0.1)\ntax = Decimal(0.2)\nprint(price + tax == Decimal(\"0.3\"))</code></pre>What does it print, and why?",
   "vi": "Một script tính hoá đơn đổi từ <code>float</code> sang <code>Decimal</code> bằng đoạn mã sau:<pre><code>from decimal import Decimal\nprice = Decimal(0.1)\ntax = Decimal(0.2)\nprint(price + tax == Decimal(\"0.3\"))</code></pre>Chương trình in ra gì và vì sao?",
   "pa": [
    [
     "<code>False</code>, because <code>0.1</code> and <code>0.2</code> already lost precision as binary floats before entering <code>Decimal()</code>.",
     "<code>False</code>, vì <code>0.1</code> và <code>0.2</code> đã mang sai số nhị phân của <code>float</code> trước khi đưa vào <code>Decimal()</code>."
    ],
    [
     "<code>True</code>, because <code>Decimal()</code> rounds any incoming float to its shortest decimal representation.",
     "<code>True</code>, vì <code>Decimal()</code> tự làm tròn mọi số float đầu vào về dạng thập phân ngắn gọn nhất."
    ],
    [
     "<code>TypeError</code>, because <code>Decimal()</code> only accepts strings or integers and rejects float arguments.",
     "<code>TypeError</code>, vì <code>Decimal()</code> chỉ nhận chuỗi hoặc số nguyên chứ không nhận tham số kiểu float."
    ],
    [
     "<code>False</code>, because <code>Decimal</code> instances cannot be compared with <code>==</code> and require <code>math.isclose()</code>.",
     "<code>False</code>, vì các đối tượng <code>Decimal</code> không so sánh được bằng <code>==</code> mà phải dùng <code>math.isclose()</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Passing a binary <code>float</code> literal like <code>0.1</code> into <code>Decimal(0.1)</code> preserves its exact binary approximation (<code>0.10000000000000000555...</code>), so <code>price + tax</code> does not equal <code>Decimal(\"0.3\")</code>. Always construct money values from strings such as <code>Decimal(\"0.1\")</code> or store integer minor units; <code>Decimal</code> does not reject floats with <code>TypeError</code>.",
   "gtVi": "Truyền thẳng số <code>float</code> như <code>0.1</code> vào <code>Decimal(0.1)</code> sẽ giữ nguyên sai số nhị phân (<code>0.10000000000000000555...</code>), khiến tổng không bằng <code>Decimal(\"0.3\")</code>. Phải khởi tạo tiền từ chuỗi như <code>Decimal(\"0.1\")</code>; nhiều người nhầm <code>Decimal()</code> sẽ tự làm tròn hộ hoặc báo <code>TypeError</code>, nhưng thực tế nó nhận bình thường kèm sai số."
  },
  {
   "ch": 1,
   "nguon": "py-1-1-kieu-du-lieu",
   "en": "An import tool reads 16-digit order IDs such as <code>\"9007199254740993\"</code> and <code>\"9007199254740992\"</code>. One script converts them with <code>float(raw)</code> while another uses <code>int(raw)</code>. What bug occurs in the <code>float(raw)</code> version?",
   "vi": "Công cụ nhập liệu đọc các mã đơn 16 chữ số như <code>\"9007199254740993\"</code> và <code>\"9007199254740992\"</code>. Một script đổi bằng <code>float(raw)</code>, script kia dùng <code>int(raw)</code>. Bản dùng <code>float(raw)</code> gặp lỗi gì?",
   "pa": [
    [
     "Distinct IDs collide silently because 64-bit <code>float</code> loses precision past ~16 digits.",
     "Các mã khác nhau bị trùng nhau trong im lặng vì <code>float</code> 64 bit mất độ chính xác sau ~16 chữ số."
    ],
    [
     "<code>float(raw)</code> raises <code>OverflowError</code> whenever the input exceeds 64-bit signed integer limits.",
     "<code>float(raw)</code> ném <code>OverflowError</code> ngay khi đầu vào vượt quá giới hạn số nguyên 64 bit."
    ],
    [
     "<code>int(raw)</code> fails on 16-digit numbers unless you append an <code>n</code> suffix like JavaScript <code>BigInt</code>.",
     "<code>int(raw)</code> sẽ hỏng với số 16 chữ số nếu không thêm hậu tố <code>n</code> giống <code>BigInt</code> ở JavaScript."
    ],
    [
     "Both versions produce identical numeric values, only differing in whether <code>.0</code> is printed.",
     "Cả hai bản đều giữ đúng giá trị số như nhau, chỉ khác ở chỗ lúc in có thêm đuôi <code>.0</code> hay không."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Python <code>float</code> uses IEEE 754 64-bit precision (about 16 decimal digits), so <code>float(\"9007199254740993\")</code> rounds to <code>9007199254740992.0</code> and silently merges two different orders. Python <code>int</code> has arbitrary precision with no <code>BigInt</code> suffix needed, and <code>float</code> does not raise <code>OverflowError</code> at 16 digits.",
   "gtVi": "Kiểu <code>float</code> 64 bit chỉ giữ được khoảng 16 chữ số có nghĩa, nên <code>float(\"9007199254740993\")</code> bị làm tròn thành <code>9007199254740992.0</code> và gộp nhầm hai đơn khác nhau. Kiểu <code>int</code> của Python mở rộng tuỳ ý theo bộ nhớ mà không cần hậu tố <code>BigInt</code>, còn <code>float</code> không hề báo <code>OverflowError</code> ở mức 16 chữ số."
  },
  {
   "ch": 1,
   "nguon": "py-1-2-chuoi",
   "en": "What does the following code print?<pre><code>line = \"  token=abc=xyz  \"\nline.strip()\nkey, val = line.split(\"=\", 1)\nprint(repr(key), repr(val))</code></pre>",
   "vi": "Đoạn mã sau in ra gì?<pre><code>line = \"  token=abc=xyz  \"\nline.strip()\nkey, val = line.split(\"=\", 1)\nprint(repr(key), repr(val))</code></pre>",
   "pa": [
    [
     "<code>'  token' 'abc=xyz  '</code>",
     "<code>'  token' 'abc=xyz  '</code>"
    ],
    [
     "<code>'token' 'abc=xyz'</code>",
     "<code>'token' 'abc=xyz'</code>"
    ],
    [
     "<code>ValueError: too many values to unpack</code>",
     "<code>ValueError: too many values to unpack</code>"
    ],
    [
     "<code>'  token' 'abc'</code>",
     "<code>'  token' 'abc'</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Strings in Python are immutable, so calling <code>line.strip()</code> without reassigning (<code>line = line.strip()</code>) throws away the stripped string and leaves the surrounding spaces intact. Passing <code>1</code> to <code>split(\"=\", 1)</code> limits splitting to the first <code>=</code>, which avoids a <code>ValueError</code> on values that contain <code>=</code>.",
   "gtVi": "Chuỗi trong Python là bất biến nên gọi <code>line.strip()</code> mà không gán lại (<code>line = line.strip()</code>) sẽ vứt bỏ chuỗi mới, giữ nguyên khoảng trắng ở hai đầu. Tham số <code>1</code> trong <code>split(\"=\", 1)</code> chỉ tách tại dấu <code>=</code> đầu tiên, nhờ vậy không bị <code>ValueError</code> khi phần giá trị có chứa thêm dấu <code>=</code>."
  },
  {
   "ch": 1,
   "nguon": "py-1-3-dieu-kien",
   "en": "A developer writes a status router using <code>match</code>:<pre><code>OK = 200\n\ndef check(resp):\n    match resp:\n        case {\"status\": OK}:\n            return f\"ok ({OK})\"\n        case _:\n            return \"other\"\n\nprint(check({\"status\": 404}))</code></pre>What is printed, and how should the pattern be fixed?",
   "vi": "Một lập trình viên viết hàm phân loại phản hồi bằng <code>match</code>:<pre><code>OK = 200\n\ndef check(resp):\n    match resp:\n        case {\"status\": OK}:\n            return f\"ok ({OK})\"\n        case _:\n            return \"other\"\n\nprint(check({\"status\": 404}))</code></pre>Đoạn mã in ra gì và cần sửa mẫu so khớp thế nào?",
   "pa": [
    [
     "It prints <code>ok (404)</code>; use a literal <code>200</code> or a dotted constant like <code>Status.OK</code> instead.",
     "In ra <code>ok (404)</code>; cần đổi thành giá trị trần <code>200</code> hoặc hằng có dấu chấm như <code>Status.OK</code>."
    ],
    [
     "It prints <code>other</code>; no fix is needed because <code>OK</code> compares against <code>200</code> automatically.",
     "In ra <code>other</code>; không cần sửa vì <code>OK</code> tự so sánh với giá trị <code>200</code> ở bên ngoài."
    ],
    [
     "It raises <code>SyntaxError</code> because a global variable name cannot appear inside a dict pattern.",
     "Báo <code>SyntaxError</code> vì không được đặt tên biến toàn cục bên trong mẫu so khớp của dict."
    ],
    [
     "It prints <code>ok (200)</code>; add <code>break</code> after the case so it stops overwriting the dict.",
     "In ra <code>ok (200)</code>; cần thêm <code>break</code> sau nhánh case để không ghi đè dữ liệu dict."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Python's <code>match</code> statement, a bare name like <code>OK</code> is a capture variable rather than a constant comparison, so <code>{\"status\": OK}</code> matches any dict with a <code>\"status\"</code> key and binds <code>OK</code> to <code>404</code>. Unlike JavaScript <code>switch</code>, comparing against a constant requires a literal (<code>200</code>) or a dotted name (such as an enum member).",
   "gtVi": "Trong câu lệnh <code>match</code> của Python, tên trần như <code>OK</code> là biến hứng giá trị chứ không phải phép so sánh hằng số, nên <code>{\"status\": OK}</code> khớp với mọi dict có khoá <code>\"status\"</code> và gán <code>OK = 404</code>. Muốn so sánh đúng giá trị thì phải viết thẳng <code>200</code> hoặc dùng tên có dấu chấm như thành viên của lớp hay enum."
  },
  {
   "ch": 1,
   "nguon": "py-1-4-vong-lap",
   "en": "A reporting script pairs 4 warehouse codes with a fees list that accidentally contains only 3 numbers:<pre><code>hubs = [\"WH-1\", \"WH-2\", \"WH-3\", \"WH-4\"]\nfees = [120_000, 85_000, 90_000]\npairs = list(zip(hubs, fees))</code></pre>What happens here, and how do you catch length mismatches immediately?",
   "vi": "Một script báo cáo ghép 4 mã kho với danh sách phí bị thiếu mất 1 phần tử:<pre><code>hubs = [\"WH-1\", \"WH-2\", \"WH-3\", \"WH-4\"]\nfees = [120_000, 85_000, 90_000]\npairs = list(zip(hubs, fees))</code></pre>Chuyện gì xảy ra, và làm sao bắt lỗi lệch độ dài ngay lập tức?",
   "pa": [
    [
     "<code>\"WH-4\"</code> is dropped silently; pass <code>strict=True</code> to <code>zip()</code> so it raises <code>ValueError</code>.",
     "<code>\"WH-4\"</code> bị bỏ qua trong im lặng; truyền <code>strict=True</code> vào <code>zip()</code> để báo <code>ValueError</code>."
    ],
    [
     "<code>\"WH-4\"</code> is paired with <code>None</code>; wrap the loop in <code>if fee is not None:</code> to detect it.",
     "<code>\"WH-4\"</code> được ghép với <code>None</code>; kiểm tra <code>if fee is not None:</code> trong vòng lặp để phát hiện."
    ],
    [
     "<code>zip()</code> already raises <code>IndexError</code> by default once <code>fees</code> runs out of items.",
     "<code>zip()</code> mặc định đã tự ném <code>IndexError</code> ngay khi danh sách <code>fees</code> hết phần tử."
    ],
    [
     "<code>\"WH-4\"</code> reuses the last fee <code>90_000</code>; compare <code>set(hubs)</code> and <code>set(fees)</code> first.",
     "<code>\"WH-4\"</code> dùng lại mức phí cuối <code>90_000</code>; cần so sánh <code>set(hubs)</code> với <code>set(fees)</code> trước."
    ]
   ],
   "so_dung": 1,
   "gtEn": "By default, <code>zip()</code> stops at the shortest iterable without warning, which silently drops <code>\"WH-4\"</code> from the report. Passing <code>strict=True</code> makes <code>zip()</code> raise a <code>ValueError</code> when lengths do not match; it never pads missing slots with <code>None</code> on its own.",
   "gtVi": "Mặc định <code>zip()</code> dừng ở dãy ngắn hơn mà không hề cảnh báo, khiến <code>\"WH-4\"</code> biến mất khỏi báo cáo. Truyền <code>strict=True</code> buộc <code>zip()</code> ném <code>ValueError</code> ngay khi hai dãy lệch độ dài; khác với lầm tưởng hay gặp là <code>zip()</code> tự điền <code>None</code> hoặc ném <code>IndexError</code>."
  },
  {
   "ch": 2,
   "nguon": "py-2-1-ham",
   "en": "What does this script print?<pre><code>def reset(items):\n    items = []\n\ndef add_fee(items):\n    items.append(5000)\n\ncart = [15000]\nreset(cart)\nadd_fee(cart)\nprint(cart)</code></pre>",
   "vi": "Đoạn script sau in ra gì?<pre><code>def reset(items):\n    items = []\n\ndef add_fee(items):\n    items.append(5000)\n\ncart = [15000]\nreset(cart)\nadd_fee(cart)\nprint(cart)</code></pre>",
   "pa": [
    [
     "<code>[15000, 5000]</code>",
     "<code>[15000, 5000]</code>"
    ],
    [
     "<code>[5000]</code>",
     "<code>[5000]</code>"
    ],
    [
     "<code>[15000]</code>",
     "<code>[15000]</code>"
    ],
    [
     "<code>[5000, 15000]</code>",
     "<code>[5000, 15000]</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Inside <code>reset()</code>, <code>items = []</code> only rebinds the local parameter name to a new empty list and leaves the caller's <code>cart</code> untouched. Inside <code>add_fee()</code>, <code>items.append(5000)</code> mutates the shared list object in place, so <code>cart</code> becomes <code>[15000, 5000]</code> rather than <code>[5000]</code>.",
   "gtVi": "Trong <code>reset()</code>, lệnh <code>items = []</code> chỉ gắn tên tham số cục bộ sang một list rỗng mới nên <code>cart</code> bên ngoài không hề đổi. Còn <code>add_fee()</code> gọi <code>append(5000)</code> để sửa trực tiếp đối tượng list đang dùng chung, nên kết quả là <code>[15000, 5000]</code> chứ không phải <code>[5000]</code>."
  },
  {
   "ch": 2,
   "nguon": "py-2-1-ham",
   "en": "A developer registers CLI handlers in a dictionary:<pre><code>def export_csv():\n    print(\"exporting\")\n    return \"done\"\n\nactions = {\"csv\": export_csv()}\nprint(\"ready\", actions[\"csv\"])</code></pre>What is printed when this file runs?",
   "vi": "Một lập trình viên đăng ký hàm xử lý CLI vào một dict:<pre><code>def export_csv():\n    print(\"exporting\")\n    return \"done\"\n\nactions = {\"csv\": export_csv()}\nprint(\"ready\", actions[\"csv\"])</code></pre>Khi chạy tệp này, màn hình in ra gì?",
   "pa": [
    [
     "<code>exporting</code> on the first line, then <code>ready done</code> on the second line.",
     "Dòng đầu in <code>exporting</code>, dòng thứ hai in <code>ready done</code>."
    ],
    [
     "Only <code>ready &lt;function export_csv&gt;</code> because dict values run lazily.",
     "Chỉ in <code>ready &lt;function export_csv&gt;</code> vì giá trị dict chạy lười."
    ],
    [
     "<code>ready</code> on the first line, then <code>exporting</code> when reading <code>actions[\"csv\"]</code>.",
     "Dòng đầu in <code>ready</code>, rồi in <code>exporting</code> khi đọc <code>actions[\"csv\"]</code>."
    ],
    [
     "It raises <code>TypeError</code> because a function call is not allowed inside a dict literal.",
     "Báo <code>TypeError</code> vì không được viết lời gọi hàm ngay trong dict literal."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Writing <code>export_csv()</code> with parentheses calls the function immediately while building the dictionary, printing <code>exporting</code> first and storing its return value <code>\"done\"</code> under <code>\"csv\"</code>. To store the function object itself for later execution, pass it without parentheses: <code>{\"csv\": export_csv}</code>.",
   "gtVi": "Viết <code>export_csv()</code> có cặp ngoặc tròn là gọi hàm chạy ngay lúc tạo dict, nên <code>exporting</code> in ra trước và <code>actions[\"csv\"]</code> chỉ lưu kết quả trả về <code>\"done\"</code>. Muốn cất chính hàm đó để sau này mới gọi thì phải bỏ ngoặc tròn thành <code>{\"csv\": export_csv}</code>."
  },
  {
   "ch": 2,
   "nguon": "py-2-2-scope",
   "en": "A web backend starts on Monday morning and stays up all week. It defines:<pre><code>from datetime import date\n\ndef daily_report(day=date.today()):\n    return f\"Report {day.isoformat()}\"</code></pre>When a request arrives on Friday and calls <code>daily_report()</code> with no arguments, what date is returned?",
   "vi": "Một dịch vụ web khởi động sáng thứ Hai và chạy liên tục cả tuần, có hàm:<pre><code>from datetime import date\n\ndef daily_report(day=date.today()):\n    return f\"Report {day.isoformat()}\"</code></pre>Khi có request vào thứ Sáu gọi <code>daily_report()</code> không truyền tham số, hàm trả về ngày nào?",
   "pa": [
    [
     "Monday's date, because default expressions are evaluated once when <code>def</code> runs.",
     "Ngày thứ Hai, vì biểu thức mặc định chỉ chạy đúng một lần lúc dòng <code>def</code> thực thi."
    ],
    [
     "Friday's date, because Python re-evaluates function call defaults on every invocation.",
     "Ngày thứ Sáu, vì Python chạy lại lời gọi hàm ở tham số mặc định mỗi lần gọi."
    ],
    [
     "It raises <code>TypeError</code> because non-literal expressions are forbidden as default values.",
     "Báo <code>TypeError</code> vì Python cấm dùng lời gọi hàm làm giá trị mặc định."
    ],
    [
     "Friday's date, because <code>date</code> objects are immutable and refresh automatically at midnight.",
     "Ngày thứ Sáu, vì đối tượng <code>date</code> là bất biến và tự cập nhật khi sang ngày mới."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Default argument expressions in Python are evaluated once at function definition time (when the module is imported on Monday), not when the function is called. Even though <code>date</code> is immutable, its value is frozen at startup; the standard fix is <code>day=None</code> followed by <code>if day is None: day = date.today()</code>.",
   "gtVi": "Biểu thức ở tham số mặc định trong Python chỉ được tính một lần duy nhất lúc định nghĩa hàm (khi module nạp sáng thứ Hai), không phải mỗi lần gọi hàm. Dù <code>date</code> là kiểu bất biến, giá trị vẫn bị đóng băng ở ngày khởi động; cách viết chuẩn là đặt <code>day=None</code> rồi gán <code>date.today()</code> bên trong hàm."
  },
  {
   "ch": 2,
   "nguon": "py-2-3-module",
   "en": "In a small project, <code>orders.py</code> starts with <code>from customers import get_name</code>, and <code>customers.py</code> starts with <code>from orders import format_code</code>. Running <code>import orders</code> raises <code>ImportError: cannot import name 'format_code' from 'orders'</code>. What is the cleanest fix?",
   "vi": "Trong một dự án nhỏ, đầu tệp <code>orders.py</code> viết <code>from customers import get_name</code>, còn đầu tệp <code>customers.py</code> viết <code>from orders import format_code</code>. Khi chạy <code>import orders</code> thì báo <code>ImportError: cannot import name 'format_code' from 'orders'</code>. Cách sửa sạch nhất là gì?",
   "pa": [
    [
     "Break the cycle by extracting shared code into a third module or keeping imports one-way.",
     "Phá vòng lặp bằng cách tách phần dùng chung sang tệp thứ ba hoặc chỉ cho import một chiều."
    ],
    [
     "Rename <code>orders.py</code> because the error means it is shadowing a standard library module.",
     "Đổi tên <code>orders.py</code> vì thông báo lỗi này có nghĩa nó đang che một module thư viện chuẩn."
    ],
    [
     "Write <code>import orders</code> twice at the top of the entry script so Python finishes loading it.",
     "Viết <code>import orders</code> hai lần ở đầu script khởi động để Python nạp nốt phần còn lại."
    ],
    [
     "Move both files' top-level imports inside <code>if __name__ == \"__main__\":</code> blocks.",
     "Chuyển các dòng import đầu tệp của cả hai file vào trong khối <code>if __name__ == \"__main__\":</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "This is a circular import: <code>orders.py</code> pauses at line 1 to load <code>customers.py</code> before <code>format_code</code> has been defined. Removing the dependency cycle (extracting shared helpers or making dependencies one-directional) solves the root cause, whereas renaming <code>orders.py</code> does nothing because <code>orders</code> is not a standard library module.",
   "gtVi": "Đây là lỗi import vòng (circular import): <code>orders.py</code> dừng ngay dòng đầu để nạp <code>customers.py</code> khi hàm <code>format_code</code> chưa kịp được định nghĩa. Tách phần dùng chung ra tệp thứ ba hoặc thiết kế phụ thuộc một chiều giải quyết tận gốc vấn đề, còn đổi tên <code>orders.py</code> không tác dụng vì nó không trùng thư viện chuẩn."
  },
  {
   "ch": 2,
   "nguon": "py-2-5-lab",
   "en": "A pricing module has <code>quote(order, rules)</code> that runs each function <code>rule(order, price)</code> from <code>RULES = [base, distance, express, loyalty_10pct, round_up]</code> in order. You must add a <code>+5,000</code> holiday surcharge applied before the 10% loyalty discount and before rounding. Which approach fits this design?",
   "vi": "Module tính giá có hàm <code>quote(order, rules)</code> chạy lần lượt từng hàm <code>rule(order, price)</code> trong danh sách <code>RULES = [base, distance, express, loyalty_10pct, round_up]</code>. Bạn cần thêm phụ phí ngày lễ <code>+5.000</code> áp dụng trước giảm giá 10% khách quen và trước khi làm tròn. Cách nào đúng tinh thần thiết kế này?",
   "pa": [
    [
     "Write one <code>holiday(order, price)</code> function and place it before <code>loyalty_10pct</code> in <code>RULES</code> without editing <code>quote()</code>.",
     "Viết một hàm <code>holiday(order, price)</code> rồi chèn trước <code>loyalty_10pct</code> trong <code>RULES</code> mà không sửa <code>quote()</code>."
    ],
    [
     "Append <code>holiday</code> to the end of <code>RULES</code> because addition and percentage discounts give the same total in any order.",
     "Nối <code>holiday</code> vào cuối <code>RULES</code> vì phép cộng và giảm theo phần trăm cho tổng giống nhau dù đổi thứ tự."
    ],
    [
     "Add an <code>if order.get(\"holiday\"):</code> branch inside <code>quote()</code> so all pricing rules stay inside one function.",
     "Thêm nhánh <code>if order.get(\"holiday\"):</code> ngay trong <code>quote()</code> để gom mọi luật tính giá vào một hàm."
    ],
    [
     "Pass <code>holiday()</code> with parentheses into <code>RULES</code> so Python computes the surcharge before <code>quote()</code> runs.",
     "Truyền <code>holiday()</code> có dấu ngoặc vào <code>RULES</code> để Python tính trước phụ phí rồi mới gọi <code>quote()</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Storing rules as functions in a list lets you extend behavior by writing one new function and inserting it at the exact position in <code>RULES</code> without touching the calculator core <code>quote()</code>. Order matters directly: adding 5,000 before a 10% discount reduces the surcharge by 500, whereas putting it at the end skips both the discount and rounding.",
   "gtVi": "Tổ chức các luật dưới dạng hàm trong một danh sách giúp bạn mở rộng bằng cách viết thêm đúng một hàm và đặt đúng vị trí trong <code>RULES</code> mà không phải đụng vào lõi <code>quote()</code>. Thứ tự rất quan trọng: cộng 5.000 trước khi giảm 10% sẽ khác hoàn toàn so với đặt cuối danh sách sau cả bước giảm giá và làm tròn."
  },
  {
   "ch": 3,
   "nguon": "py-3-1-list-tuple",
   "en": "Review this permission helper:<pre><code>ALLOWED_ROLES = [\"viewer\", \"editor\"]\n\ndef get_roles():\n    return ALLOWED_ROLES\n\nroles = get_roles()\nroles.append(\"admin\")\nprint(ALLOWED_ROLES)</code></pre>What does it print, and how do you stop callers from mutating <code>ALLOWED_ROLES</code>?",
   "vi": "Xem đoạn mã quản lý quyền sau:<pre><code>ALLOWED_ROLES = [\"viewer\", \"editor\"]\n\ndef get_roles():\n    return ALLOWED_ROLES\n\nroles = get_roles()\nroles.append(\"admin\")\nprint(ALLOWED_ROLES)</code></pre>Đoạn mã in ra gì, và làm sao ngăn nơi gọi sửa được <code>ALLOWED_ROLES</code>?",
   "pa": [
    [
     "It prints <code>['viewer', 'editor', 'admin']</code>; store <code>ALLOWED_ROLES</code> as a <code>tuple</code> or return a copy.",
     "In ra <code>['viewer', 'editor', 'admin']</code>; hãy lưu <code>ALLOWED_ROLES</code> bằng <code>tuple</code> hoặc trả về bản sao."
    ],
    [
     "It prints <code>['viewer', 'editor']</code>; uppercase names in Python are automatically read-only constants.",
     "In ra <code>['viewer', 'editor']</code>; tên viết HOA trong Python tự động là hằng số chỉ đọc."
    ],
    [
     "It prints <code>['viewer', 'editor', 'admin']</code>; rename the constant to <code>_ALLOWED_ROLES</code> to lock it.",
     "In ra <code>['viewer', 'editor', 'admin']</code>; chỉ cần đổi tên thành <code>_ALLOWED_ROLES</code> để khoá quyền sửa."
    ],
    [
     "It raises <code>TypeError</code> because a global list returned from a function cannot be appended to.",
     "Báo <code>TypeError</code> vì list toàn cục trả ra từ hàm không cho phép gọi <code>append()</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Returning the internal list hands the caller a reference to the exact same mutable object, so <code>roles.append(\"admin\")</code> modifies <code>ALLOWED_ROLES</code> for the entire process. Storing constants as a <code>tuple</code> (or returning <code>tuple(ALLOWED_ROLES)</code>) prevents mutation; ALL_CAPS and leading underscores are only naming conventions, not runtime locks.",
   "gtVi": "Trả về chính list nội bộ là đưa cho nơi gọi tham chiếu tới cùng một đối tượng có thể sửa, nên <code>roles.append(\"admin\")</code> làm thay đổi <code>ALLOWED_ROLES</code> trên toàn tiến trình. Lưu hằng bằng <code>tuple</code> hoặc trả bản sao mới chặn được sửa đổi; viết HOA hay thêm gạch dưới chỉ là quy ước chứ không khoá lúc chạy."
  },
  {
   "ch": 3,
   "nguon": "py-3-2-dict-set",
   "en": "What does the following code print?<pre><code>from collections import Counter, defaultdict\n\ncounts = Counter([\"HN\", \"DN\"])\ngroups = defaultdict(list)\ngroups[\"HN\"].append(10)\n\n_ = counts[\"HP\"]\n_ = groups[\"HP\"]\nprint(\"HP\" in counts, \"HP\" in groups)</code></pre>",
   "vi": "Đoạn mã sau in ra gì?<pre><code>from collections import Counter, defaultdict\n\ncounts = Counter([\"HN\", \"DN\"])\ngroups = defaultdict(list)\ngroups[\"HN\"].append(10)\n\n_ = counts[\"HP\"]\n_ = groups[\"HP\"]\nprint(\"HP\" in counts, \"HP\" in groups)</code></pre>",
   "pa": [
    [
     "<code>False True</code>",
     "<code>False True</code>"
    ],
    [
     "<code>True True</code>",
     "<code>True True</code>"
    ],
    [
     "<code>False False</code>",
     "<code>False False</code>"
    ],
    [
     "<code>KeyError: 'HP'</code>",
     "<code>KeyError: 'HP'</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Reading a missing key on a <code>Counter</code> returns <code>0</code> without inserting that key into the dictionary, so <code>\"HP\" in counts</code> remains <code>False</code>. By contrast, reading <code>groups[\"HP\"]</code> on a <code>defaultdict(list)</code> invokes <code>list()</code> and stores <code>\"HP\": []</code> immediately, which is why you should convert a <code>defaultdict</code> to a plain <code>dict</code> before returning it.",
   "gtVi": "Đọc một khoá chưa có trong <code>Counter</code> chỉ trả về <code>0</code> mà không lưu khoá đó vào dict, nên <code>\"HP\" in counts</code> vẫn là <code>False</code>. Ngược lại, đọc <code>groups[\"HP\"]</code> trên <code>defaultdict(list)</code> sẽ lập tức tạo và lưu luôn <code>\"HP\": []</code>, nên dễ gây bất ngờ nếu quên đổi sang <code>dict</code> thường trước khi bàn giao."
  },
  {
   "ch": 3,
   "nguon": "py-3-2-dict-set",
   "en": "A reconciliation script checks 50,000 warehouse IDs against a list <code>billed_ids</code> of 50,000 IDs:<pre><code>missing = [x for x in warehouse_ids if x not in billed_ids]</code></pre>It takes far too long to finish. Which single change drops the runtime to a fraction of a second?",
   "vi": "Một script đối chiếu kiểm tra 50.000 mã kho với list <code>billed_ids</code> gồm 50.000 mã:<pre><code>missing = [x for x in warehouse_ids if x not in billed_ids]</code></pre>Đoạn mã chạy quá lâu. Thay đổi duy nhất nào giúp thời gian giảm xuống chỉ còn chưa tới một giây?",
   "pa": [
    [
     "Convert <code>billed_ids</code> to a <code>set</code> before the comprehension so membership lookup uses hashing.",
     "Đổi <code>billed_ids</code> sang <code>set</code> trước comprehension để phép kiểm <code>in</code> tra cứu bằng mã băm."
    ],
    [
     "Replace the list comprehension with a <code>for</code> loop and <code>append()</code> to avoid comprehension overhead.",
     "Thay list comprehension bằng vòng <code>for</code> và <code>append()</code> để bỏ chi phí tạo biểu thức."
    ],
    [
     "Call <code>billed_ids.sort()</code> first so Python's <code>not in</code> operator automatically uses binary search.",
     "Gọi <code>billed_ids.sort()</code> trước để toán tử <code>not in</code> tự động chuyển sang tìm kiếm nhị phân."
    ],
    [
     "Convert <code>billed_ids</code> to a <code>tuple</code> because immutable sequences support hash-based lookup.",
     "Đổi <code>billed_ids</code> sang <code>tuple</code> vì dãy bất biến hỗ trợ tra cứu trực tiếp bằng mã băm."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Checking <code>x not in billed_ids</code> on a list scans linearly on every item, doing up to 2.5 billion comparisons for 50,000 x 50,000 elements. Converting <code>billed_ids</code> to a <code>set</code> makes each membership check O(1) via hashing; sorting a list or converting it to a <code>tuple</code> still performs a linear scan with <code>in</code>.",
   "gtVi": "Kiểm tra <code>x not in billed_ids</code> trên một list phải dò tuần tự từ đầu tới cuối cho từng phần tử, thành tới 2,5 tỷ bước so sánh. Chuyển <code>billed_ids</code> sang <code>set</code> đưa mỗi lần tra cứu về O(1) nhờ bảng băm; còn sắp xếp list hay đổi sang <code>tuple</code> thì toán tử <code>in</code> vẫn dò tuyến tính như cũ."
  },
  {
   "ch": 3,
   "nguon": "py-3-3-comprehension",
   "en": "Given <code>batches = [[\"A1\", \"A2\"], [], [\"B1\"]]</code>, which expression produces the flat list <code>['A1', 'A2', 'B1']</code>?",
   "vi": "Cho <code>batches = [[\"A1\", \"A2\"], [], [\"B1\"]]</code>. Biểu thức nào tạo ra đúng list phẳng <code>['A1', 'A2', 'B1']</code>?",
   "pa": [
    [
     "<code>[code for batch in batches for code in batch]</code>",
     "<code>[code for batch in batches for code in batch]</code>"
    ],
    [
     "<code>[code for code in batch for batch in batches]</code>",
     "<code>[code for code in batch for batch in batches]</code>"
    ],
    [
     "<code>[batch for batch in batches if batch]</code>",
     "<code>[batch for batch in batches if batch]</code>"
    ],
    [
     "<code>{code for batch in batches for code in batch}</code>",
     "<code>{code for batch in batches for code in batch}</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "In a nested comprehension, loops appear in the same left-to-right order as nested <code>for</code> statements: outer loop (<code>for batch in batches</code>) first, inner loop (<code>for code in batch</code>) second. Reversing them raises <code>NameError</code> because <code>batch</code> is not yet defined, while curly braces build an unordered <code>set</code> instead of a list.",
   "gtVi": "Trong comprehension lồng nhau, các vòng <code>for</code> viết theo đúng thứ tự từ ngoài vào trong như vòng lặp thường: <code>for batch in batches</code> trước rồi mới tới <code>for code in batch</code>. Đảo ngược thứ tự sẽ gây <code>NameError</code> vì chưa có biến <code>batch</code>, còn dùng ngoặc nhọn lại tạo ra một <code>set</code> không giữ thứ tự."
  },
  {
   "ch": 3,
   "nguon": "py-3-4-iterator-generator",
   "en": "A developer tries to group city totals with <code>itertools.groupby</code>:<pre><code>from itertools import groupby\n\nrows = [(\"HN\", 10), (\"DN\", 20), (\"HN\", 30)]\nres = {k: [v for _, v in g] for k, g in groupby(rows, key=lambda r: r[0])}\nprint(res)</code></pre>What does this print, and why?",
   "vi": "Một lập trình viên gom nhóm theo thành phố bằng <code>itertools.groupby</code>:<pre><code>from itertools import groupby\n\nrows = [(\"HN\", 10), (\"DN\", 20), (\"HN\", 30)]\nres = {k: [v for _, v in g] for k, g in groupby(rows, key=lambda r: r[0])}\nprint(res)</code></pre>Đoạn mã in ra gì và vì sao?",
   "pa": [
    [
     "<code>{'HN': [30], 'DN': [20]}</code>, because <code>groupby</code> only groups adjacent keys and the later <code>'HN'</code> overwrites.",
     "<code>{'HN': [30], 'DN': [20]}</code>, vì <code>groupby</code> chỉ gom khoá liền nhau nên <code>'HN'</code> sau đè <code>'HN'</code> trước."
    ],
    [
     "<code>{'HN': [10, 30], 'DN': [20]}</code>, because <code>groupby</code> automatically sorts the input by the key function.",
     "<code>{'HN': [10, 30], 'DN': [20]}</code>, vì <code>groupby</code> tự động sắp xếp dữ liệu đầu vào theo hàm <code>key</code>."
    ],
    [
     "<code>{'HN': [10], 'DN': [20]}</code>, because a dict comprehension ignores any key that has already been seen.",
     "<code>{'HN': [10], 'DN': [20]}</code>, vì dict comprehension bỏ qua các khoá đã xuất hiện trước đó."
    ],
    [
     "It raises <code>ValueError</code> because <code>groupby</code> rejects unsorted input sequences at runtime.",
     "Báo <code>ValueError</code> vì <code>groupby</code> từ chối chạy khi phát hiện dãy đầu vào chưa được sắp xếp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>itertools.groupby</code> starts a new group whenever the key changes, so unsorted <code>rows</code> yields three groups: <code>'HN'</code> (10), <code>'DN'</code> (20), and <code>'HN'</code> (30). In the dict comprehension, the second <code>'HN'</code> silently overwrites the first; sort <code>rows</code> by the same key first or use <code>defaultdict(list)</code> instead.",
   "gtVi": "<code>itertools.groupby</code> mở nhóm mới mỗi khi khoá đổi, nên với dữ liệu chưa sắp nó sinh ra ba nhóm: <code>'HN'</code> (10), <code>'DN'</code> (20) rồi lại <code>'HN'</code> (30). Khi đưa vào dict comprehension, nhóm <code>'HN'</code> sau ghi đè nhóm trước trong im lặng; phải sắp dữ liệu theo đúng khoá trước hoặc dùng <code>defaultdict(list)</code>."
  },
  {
   "ch": 4,
   "nguon": "py-4-1-class-co-ban",
   "en": "A developer used to Java writes this class:<pre><code>class Order:\n    def __init__(self, code):\n        self.code = code\n        self.state = \"new\"\n\n    def ship(self):\n        state = \"shipped\"\n\no = Order(\"SM-1\")\no.ship()\nprint(o.state)</code></pre>What does it print?",
   "vi": "Một lập trình viên quen viết Java tạo class sau:<pre><code>class Order:\n    def __init__(self, code):\n        self.code = code\n        self.state = \"new\"\n\n    def ship(self):\n        state = \"shipped\"\n\no = Order(\"SM-1\")\no.ship()\nprint(o.state)</code></pre>Chương trình in ra gì?",
   "pa": [
    [
     "<code>new</code>, because <code>state = \"shipped\"</code> without <code>self.</code> creates a local variable.",
     "<code>new</code>, vì <code>state = \"shipped\"</code> thiếu <code>self.</code> chỉ tạo ra một biến cục bộ."
    ],
    [
     "<code>shipped</code>, because Python resolves unassigned field names to <code>self</code> inside methods.",
     "<code>shipped</code>, vì trong phương thức Python tự tìm tên thuộc tính trên <code>self</code>."
    ],
    [
     "It raises <code>NameError</code> because <code>state</code> was never declared inside <code>ship()</code>.",
     "Báo <code>NameError</code> vì biến <code>state</code> chưa từng được khai báo bên trong <code>ship()</code>."
    ],
    [
     "It raises <code>UnboundLocalError</code> because <code>state</code> already exists on the instance.",
     "Báo <code>UnboundLocalError</code> vì thuộc tính <code>state</code> đã tồn tại sẵn trên đối tượng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unlike Java, Python never implicitly resolves instance attributes without <code>self.</code>. Assigning <code>state = \"shipped\"</code> inside <code>ship()</code> simply binds a local variable that disappears when the method returns, leaving <code>self.state</code> as <code>\"new\"</code> with no error raised.",
   "gtVi": "Khác với Java, Python không bao giờ tự suy ra thuộc tính đối tượng nếu bạn bỏ qua <code>self.</code>. Lệnh <code>state = \"shipped\"</code> trong <code>ship()</code> chỉ tạo một biến cục bộ rồi mất khi hàm kết thúc, còn <code>self.state</code> vẫn là <code>\"new\"</code> mà không hề báo lỗi gì."
  },
  {
   "ch": 4,
   "nguon": "py-4-2-ke-thua",
   "en": "A developer subclasses <code>list</code> as <code>class PositiveFees(list):</code> and overrides <code>append()</code> to reject negative numbers. Later, negative fees still slip in through <code>extend()</code> and index assignment. What is the recommended fix?",
   "vi": "Một bạn kế thừa <code>list</code> bằng <code>class PositiveFees(list):</code> và ghi đè <code>append()</code> để chặn số âm. Sau đó số âm vẫn lọt vào qua <code>extend()</code> và phép gán theo chỉ số. Cách sửa nên dùng là gì?",
   "pa": [
    [
     "Use composition: hold <code>self._items = []</code> inside and expose only validated methods.",
     "Dùng composition: giữ <code>self._items = []</code> bên trong và chỉ mở phương thức có kiểm."
    ],
    [
     "Add <code>@dataclass(frozen=True)</code> to <code>PositiveFees</code> so <code>extend()</code> raises an error.",
     "Gắn <code>@dataclass(frozen=True)</code> lên <code>PositiveFees</code> để chặn mọi lời gọi <code>extend()</code>."
    ],
    [
     "Subclass <code>tuple</code> instead of <code>list</code>, then override <code>append()</code> to store valid values.",
     "Kế thừa từ <code>tuple</code> thay vì <code>list</code>, rồi ghi đè <code>append()</code> để thêm giá trị hợp lệ."
    ],
    [
     "Call <code>super().append()</code> inside <code>__init__</code> so <code>extend()</code> automatically routes through <code>append()</code>.",
     "Gọi <code>super().append()</code> trong <code>__init__</code> để <code>extend()</code> tự động chạy qua <code>append()</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Inheriting from built-in containers like <code>list</code> or <code>dict</code> exposes dozens of mutation methods (<code>extend</code>, <code>insert</code>, <code>__setitem__</code>, <code>clear</code>) that bypass your overridden <code>append()</code>. Composition gives your class a list internally and exposes only the controlled API you want, whereas <code>frozen=True</code> does not block mutating a list.",
   "gtVi": "Kế thừa trực tiếp từ <code>list</code> hay <code>dict</code> mở ra hàng chục phương thức sửa dữ liệu (<code>extend</code>, <code>insert</code>, <code>clear</code>, gán theo chỉ số) đi vòng qua luật bạn viết trong <code>append()</code>. Dùng composition để giữ một list bên trong và chỉ cung cấp đúng thao tác cho phép là cách an toàn; còn <code>frozen=True</code> không hề khoá được việc sửa phần tử trong list."
  },
  {
   "ch": 4,
   "nguon": "py-4-3-dataclass",
   "en": "Consider this frozen dataclass:<pre><code>from dataclasses import dataclass, replace\n\n@dataclass(frozen=True)\nclass Parcel:\n    code: str\n    kg: float\n\n    def __post_init__(self):\n        if self.kg &lt;= 0:\n            raise ValueError(\"kg must be positive\")\n\na = Parcel(\"P-1\", 2.0)</code></pre>What happens when you run <code>replace(a, kg=0)</code>?",
   "vi": "Xét dataclass đóng băng sau:<pre><code>from dataclasses import dataclass, replace\n\n@dataclass(frozen=True)\nclass Parcel:\n    code: str\n    kg: float\n\n    def __post_init__(self):\n        if self.kg &lt;= 0:\n            raise ValueError(\"kg must be positive\")\n\na = Parcel(\"P-1\", 2.0)</code></pre>Chuyện gì xảy ra khi chạy <code>replace(a, kg=0)</code>?",
   "pa": [
    [
     "It raises <code>ValueError</code> because <code>replace()</code> constructs a new <code>Parcel</code> and runs <code>__post_init__</code>.",
     "Ném <code>ValueError</code> vì <code>replace()</code> tạo đối tượng <code>Parcel</code> mới và chạy lại <code>__post_init__</code>."
    ],
    [
     "It raises <code>FrozenInstanceError</code> because <code>replace()</code> cannot be used on a <code>frozen=True</code> dataclass.",
     "Ném <code>FrozenInstanceError</code> vì <code>replace()</code> không dùng được trên dataclass có <code>frozen=True</code>."
    ],
    [
     "It returns <code>Parcel(code='P-1', kg=0)</code> because <code>replace()</code> copies fields directly and skips <code>__post_init__</code>.",
     "Trả về <code>Parcel(code='P-1', kg=0)</code> vì <code>replace()</code> sao chép thẳng trường và bỏ qua <code>__post_init__</code>."
    ],
    [
     "It mutates <code>a.kg</code> to <code>0</code> in place and returns <code>None</code> because <code>replace()</code> bypasses freezing.",
     "Sửa <code>a.kg</code> thành <code>0</code> tại chỗ và trả về <code>None</code> vì <code>replace()</code> vượt qua khoá đóng băng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>dataclasses.replace()</code> is designed to work with <code>frozen=True</code> dataclasses by calling the class constructor with updated field values, leaving <code>a</code> untouched. Because it creates a new instance through <code>__init__</code>, <code>__post_init__</code> runs automatically and rejects <code>kg=0</code> with <code>ValueError</code>.",
   "gtVi": "<code>dataclasses.replace()</code> sinh ra để dùng với dataclass <code>frozen=True</code>: nó giữ nguyên <code>a</code> và gọi lại hàm khởi tạo của lớp với giá trị mới. Vì đi qua <code>__init__</code>, nên <code>__post_init__</code> tự động chạy lại và chặn <code>kg=0</code> bằng <code>ValueError</code> chứ không hề bỏ qua phép kiểm hay báo <code>FrozenInstanceError</code>."
  },
  {
   "ch": 4,
   "nguon": "py-4-4-dunder",
   "en": "Which TWO statements about Python dunder methods and dataclass representations are true? (Choose TWO)",
   "vi": "Hai phát biểu nào sau đây về dunder method và cách hiển thị của dataclass trong Python là đúng? (Chọn HAI)",
   "pa": [
    [
     "Printing a list like <code>print([order])</code> calls each item's <code>__repr__</code>, even if <code>__str__</code> is defined.",
     "In một list như <code>print([order])</code> sẽ gọi <code>__repr__</code> của từng phần tử, dù lớp đã có <code>__str__</code>."
    ],
    [
     "Using <code>field(repr=False)</code> on a dataclass field hides sensitive values like tokens from <code>repr()</code>.",
     "Dùng <code>field(repr=False)</code> cho một trường dataclass sẽ giấu giá trị nhạy cảm như token khỏi <code>repr()</code>."
    ],
    [
     "If a class defines <code>__str__</code> without <code>__repr__</code>, <code>repr(obj)</code> automatically falls back to <code>__str__</code>.",
     "Nếu lớp chỉ viết <code>__str__</code> mà thiếu <code>__repr__</code> thì <code>repr(obj)</code> tự động dùng lại <code>__str__</code>."
    ],
    [
     "When <code>__add__</code> gets an unsupported type, it should return <code>False</code> so Python raises <code>TypeError</code>.",
     "Khi <code>__add__</code> gặp kiểu không hỗ trợ, nó nên trả <code>False</code> để Python tự ném <code>TypeError</code>."
    ],
    [
     "A custom collection defining <code>__len__</code> without <code>__bool__</code> is always truthy, even when empty.",
     "Tập hợp tự viết chỉ có <code>__len__</code> mà thiếu <code>__bool__</code> thì luôn đúng trong <code>if</code>, kể cả khi rỗng."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Containers such as lists always display elements with <code>__repr__</code>, and <code>field(repr=False)</code> prevents dataclass secrets from leaking into logs via <code>__repr__</code>. The fallback goes the other way: <code>str()</code> falls back to <code>__repr__</code>, not vice versa; unsupported operators must return <code>NotImplemented</code>; and <code>bool(obj)</code> falls back to <code>len(obj) != 0</code>.",
   "gtVi": "Các vật chứa như list luôn dùng <code>__repr__</code> để hiển thị phần tử bên trong, và <code>field(repr=False)</code> giúp giấu mật khẩu hay token khỏi log của dataclass. Chiều dự phòng là ngược lại: <code>str()</code> dùng tạm <code>__repr__</code> chứ <code>repr()</code> không gọi <code>__str__</code>; toán tử không hỗ trợ phải trả <code>NotImplemented</code>; còn <code>bool(obj)</code> tự xét <code>len(obj) != 0</code>."
  },
  {
   "ch": 4,
   "nguon": "py-4-5-pydantic",
   "en": "An import pipeline receives dates formatted as <code>\"23/12/2026\"</code> into a Pydantic model field <code>day: date</code>. You write a <code>@field_validator(\"day\", mode=\"before\")</code> to parse <code>\"%d/%m/%Y\"</code> into a <code>date</code>. Why is <code>mode=\"before\"</code> required here?",
   "vi": "Luồng nhập dữ liệu nhận ngày dạng <code>\"23/12/2026\"</code> vào trường <code>day: date</code> của một model Pydantic. Bạn viết <code>@field_validator(\"day\", mode=\"before\")</code> để đổi chuỗi <code>\"%d/%m/%Y\"</code> thành <code>date</code>. Vì sao bắt buộc phải có <code>mode=\"before\"</code>?",
   "pa": [
    [
     "It runs on the raw string before Pydantic's built-in <code>date</code> parser rejects <code>\"23/12/2026\"</code>.",
     "Nó chạy trên chuỗi thô trước khi bộ đọc <code>date</code> mặc định của Pydantic từ chối <code>\"23/12/2026\"</code>."
    ],
    [
     "It checks <code>day</code> before any other field so Pydantic can stop early at the first error.",
     "Nó kiểm tra trường <code>day</code> trước mọi trường khác để Pydantic dừng ngay ở lỗi đầu tiên."
    ],
    [
     "It temporarily disables <code>extra=\"forbid\"</code> while converting local date formats.",
     "Nó tạm tắt <code>extra=\"forbid\"</code> trong lúc chuyển đổi các định dạng ngày địa phương."
    ],
    [
     "It makes the validator run for <code>model_validate_json()</code>, whereas the default mode ignores JSON.",
     "Nó giúp validator chạy với <code>model_validate_json()</code>, còn chế độ mặc định bỏ qua JSON."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Pydantic's default validator mode (<code>mode=\"after\"</code>) only runs after built-in type parsing succeeds, which fails immediately on <code>\"23/12/2026\"</code> because ISO format <code>YYYY-MM-DD</code> is expected. Setting <code>mode=\"before\"</code> intercepts the raw input first so your validator can convert it into a valid <code>date</code>, while Pydantic still collects errors across all fields.",
   "gtVi": "Chế độ mặc định (<code>mode=\"after\"</code>) chỉ chạy sau khi bộ chuyển kiểu có sẵn thành công, mà bộ này sẽ từ chối ngay <code>\"23/12/2026\"</code> vì chờ dạng chuẩn ISO <code>YYYY-MM-DD</code>. Đặt <code>mode=\"before\"</code> giúp hàm của bạn đón chuỗi thô trước để đổi sang <code>date</code> hợp lệ, chứ không phải để dừng sớm ở lỗi đầu tiên."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT1-A",
   "points": 4,
   "en": "<p>You are building an automated invoice reconciliation tool that compares dirty text exports from two departments: <b>ledger</b> and <b>bank</b>. Implement three functions using only the Python standard library:</p><ul><li><code>parse_code(raw)</code>: strip whitespace and uppercase. The text must start with <code>\"INV\"</code>; remove one leading <code>\"INV\"</code>, then remove at most one leading <code>\"-\"</code>. The remaining part must be non-empty and contain only ASCII decimal digits (<code>isascii()</code> and <code>isdecimal()</code>). Return <code>\"INV-\" + digits</code>, or <code>None</code> if invalid.</li><li><code>parse_vnd(raw)</code>: strip whitespace, lowercase, remove every unit in <code>CURRENCY_UNITS</code> (in order), and strip again. Return <code>None</code> if the result is empty or contains both <code>\".\"</code> and <code>\",\"</code>. Replace <code>\",\"</code> with <code>\".\"</code> and split on <code>\".\"</code>. Every group must be non-empty ASCII decimal digits. If there is more than one group, the first group must have 1 to 3 digits and every following group must have exactly 3 digits. Return the integer value (<code>0</code> is valid), or <code>None</code> if invalid.</li><li><code>reconcile(ledger_lines, bank_lines)</code>: do not modify the input lists. Process <code>ledger_lines</code> (1-based line numbers, skipping empty/whitespace-only lines), splitting each line on <code>\";\"</code> and stripping each field. Check rules in this exact order and record the first failure as <code>(\"ledger\", line_no, reason)</code>: (1) <code>\"fields\"</code> if field count != 3 (expected <code>code; region; amount</code>); (2) <code>\"code\"</code> if <code>parse_code(code)</code> is <code>None</code>; (3) <code>\"region\"</code> if region is empty; (4) <code>\"amount\"</code> if <code>parse_vnd(amount)</code> is <code>None</code>; (5) <code>\"duplicate\"</code> if the normalized code was already accepted earlier in ledger (keep the first accepted entry). Uppercase accepted regions.</li><li>Process <code>bank_lines</code> the same way (1-based line numbers, skipping blank lines, splitting on <code>\"|\"</code>), checking in order: (1) <code>\"fields\"</code> if field count != 2 (expected <code>code | amount</code>); (2) <code>\"code\"</code>; (3) <code>\"amount\"</code>; (4) <code>\"duplicate\"</code> (keep first accepted entry). Record rejections as <code>(\"bank\", line_no, reason)</code>.</li><li>Return a <code>dict</code> with five keys: <code>\"matched\"</code> (sorted list of codes with equal amounts on both sides), <code>\"only_ledger\"</code> (sorted list of <code>(code, region, amount)</code>), <code>\"only_bank\"</code> (sorted list of <code>(code, amount)</code>), <code>\"mismatch\"</code> (sorted list of <code>(code, region, ledger_amount, bank_amount)</code> where amounts differ), and <code>\"rejected\"</code> (all ledger rejections followed by all bank rejections, preserving line order).</li></ul>",
   "vi": "<p>Bạn xây dựng công cụ đối chiếu hoá đơn tự động giữa hai bản xuất dạng chữ khá bẩn từ <b>sổ cái (ledger)</b> và <b>ngân hàng (bank)</b>. Chỉ dùng thư viện chuẩn Python để viết ba hàm sau:</p><ul><li><code>parse_code(raw)</code>: cắt khoảng trắng hai đầu và đổi chữ HOA. Chuỗi phải bắt đầu bằng <code>\"INV\"</code>; bỏ đúng một tiền tố <code>\"INV\"</code>, sau đó bỏ tối đa một dấu <code>\"-\"</code> ở đầu. Phần còn lại phải không rỗng và chỉ gồm chữ số thập phân ASCII (<code>isascii()</code> và <code>isdecimal()</code>). Trả về <code>\"INV-\" + phần_số</code>, hoặc <code>None</code> nếu không hợp lệ.</li><li><code>parse_vnd(raw)</code>: cắt khoảng trắng, đổi chữ thường, xoá lần lượt các đơn vị trong <code>CURRENCY_UNITS</code> rồi cắt khoảng trắng lần nữa. Trả về <code>None</code> nếu rỗng hoặc chứa cả <code>\".\"</code> lẫn <code>\",\"</code>. Đổi <code>\",\"</code> thành <code>\".\"</code> rồi tách theo <code>\".\"</code>. Mọi nhóm phải không rỗng và chỉ gồm chữ số thập phân ASCII. Nếu có nhiều hơn 1 nhóm, nhóm đầu phải có 1 đến 3 chữ số và mọi nhóm sau có đúng 3 chữ số. Trả về số nguyên (<code>0</code> vẫn hợp lệ), hoặc <code>None</code> nếu sai.</li><li><code>reconcile(ledger_lines, bank_lines)</code>: không sửa hai list đầu vào. Duyệt <code>ledger_lines</code> (đánh số dòng từ 1, bỏ qua dòng trống/chỉ có khoảng trắng), tách theo <code>\";\"</code> và <code>strip()</code> từng trường. Kiểm tra theo đúng thứ tự sau và ghi lỗi đầu tiên dạng <code>(\"ledger\", line_no, reason)</code>: (1) <code>\"fields\"</code> nếu số trường khác 3 (<code>mã; vùng; số tiền</code>); (2) <code>\"code\"</code> nếu <code>parse_code</code> trả <code>None</code>; (3) <code>\"region\"</code> nếu vùng rỗng; (4) <code>\"amount\"</code> nếu <code>parse_vnd</code> trả <code>None</code>; (5) <code>\"duplicate\"</code> nếu mã đã được nhận trước đó trong ledger (giữ bản ghi hợp lệ đầu tiên). Đổi <code>region</code> hợp lệ thành chữ HOA.</li><li>Duyệt <code>bank_lines</code> tương tự (số dòng từ 1, bỏ dòng trống, tách theo <code>\"|\"</code>), kiểm tra theo thứ tự: (1) <code>\"fields\"</code> nếu số trường khác 2 (<code>mã | số tiền</code>); (2) <code>\"code\"</code>; (3) <code>\"amount\"</code>; (4) <code>\"duplicate\"</code> (giữ bản ghi hợp lệ đầu tiên). Ghi lỗi dạng <code>(\"bank\", line_no, reason)</code>.</li><li>Trả về một <code>dict</code> gồm 5 khoá: <code>\"matched\"</code> (list mã đã sắp tăng dần khớp tiền ở cả hai bên), <code>\"only_ledger\"</code> (list đã sắp của <code>(code, region, amount)</code>), <code>\"only_bank\"</code> (list đã sắp của <code>(code, amount)</code>), <code>\"mismatch\"</code> (list đã sắp của <code>(code, region, ledger_amount, bank_amount)</code> khi lệch tiền), và <code>\"rejected\"</code> (gồm các lỗi bên ledger trước rồi đến bên bank, giữ thứ tự dòng).</li></ul>",
   "cho": "CURRENCY_UNITS = (\"vnđ\", \"vnd\", \"đ\", \"₫\")\n",
   "viet": "def parse_code(raw: str) -> str | None:\n    # write your solution here\n    pass\n\n\ndef parse_vnd(raw: str) -> int | None:\n    # write your solution here\n    pass\n\n\ndef reconcile(ledger_lines: list[str], bank_lines: list[str]) -> dict:\n    # write your solution here\n    pass\n",
   "giai": "def parse_code(raw: str) -> str | None:\n    text = raw.strip().upper()\n    if not text.startswith(\"INV\"):\n        return None\n    rest = text.removeprefix(\"INV\").removeprefix(\"-\")\n    if not rest or not (rest.isascii() and rest.isdecimal()):\n        return None\n    return f\"INV-{rest}\"\n\n\ndef parse_vnd(raw: str) -> int | None:\n    text = raw.strip().lower()\n    for unit in CURRENCY_UNITS:\n        text = text.replace(unit, \"\")\n    text = text.strip()\n    if not text or (\".\" in text and \",\" in text):\n        return None\n    groups = text.replace(\",\", \".\").split(\".\")\n    for group in groups:\n        if not group or not (group.isascii() and group.isdecimal()):\n            return None\n    if len(groups) > 1:\n        if len(groups[0]) > 3:\n            return None\n        for group in groups[1:]:\n            if len(group) != 3:\n                return None\n    return int(\"\".join(groups))\n\n\ndef reconcile(ledger_lines: list[str], bank_lines: list[str]) -> dict:\n    ledger = {}\n    bank = {}\n    rejected = []\n\n    for line_no, line in enumerate(ledger_lines, start=1):\n        if not line.strip():\n            continue\n        fields = [part.strip() for part in line.split(\";\")]\n        if len(fields) != 3:\n            rejected.append((\"ledger\", line_no, \"fields\"))\n            continue\n        code = parse_code(fields[0])\n        if code is None:\n            rejected.append((\"ledger\", line_no, \"code\"))\n            continue\n        region = fields[1].upper()\n        if not region:\n            rejected.append((\"ledger\", line_no, \"region\"))\n            continue\n        amount = parse_vnd(fields[2])\n        if amount is None:\n            rejected.append((\"ledger\", line_no, \"amount\"))\n            continue\n        if code in ledger:\n            rejected.append((\"ledger\", line_no, \"duplicate\"))\n            continue\n        ledger[code] = (region, amount)\n\n    for line_no, line in enumerate(bank_lines, start=1):\n        if not line.strip():\n            continue\n        fields = [part.strip() for part in line.split(\"|\")]\n        if len(fields) != 2:\n            rejected.append((\"bank\", line_no, \"fields\"))\n            continue\n        code = parse_code(fields[0])\n        if code is None:\n            rejected.append((\"bank\", line_no, \"code\"))\n            continue\n        amount = parse_vnd(fields[1])\n        if amount is None:\n            rejected.append((\"bank\", line_no, \"amount\"))\n            continue\n        if code in bank:\n            rejected.append((\"bank\", line_no, \"duplicate\"))\n            continue\n        bank[code] = amount\n\n    both = sorted(ledger.keys() & bank.keys())\n    matched = [c for c in both if ledger[c][1] == bank[c]]\n    mismatch = [\n        (c, ledger[c][0], ledger[c][1], bank[c])\n        for c in both\n        if ledger[c][1] != bank[c]\n    ]\n    only_ledger = [\n        (c, ledger[c][0], ledger[c][1])\n        for c in sorted(ledger.keys() - bank.keys())\n    ]\n    only_bank = [(c, bank[c]) for c in sorted(bank.keys() - ledger.keys())]\n    return {\n        \"matched\": matched,\n        \"only_ledger\": only_ledger,\n        \"only_bank\": only_bank,\n        \"mismatch\": mismatch,\n        \"rejected\": rejected,\n    }\n",
   "chay": "codes = [\" inv-001 \", \"INV002\", \"IN-003\", \"INV--004\", \"INV-\", \"ORD-005\"]\nprint(\"codes:\", [parse_code(c) for c in codes])\n\namounts = [\"1.250.000 VNĐ\", \"45,000đ\", \"0\", \"12.5 đ\", \"1.250,00\", \"100²\", \"1250.000\", \"-5000\"]\nprint(\"amounts:\", [parse_vnd(a) for a in amounts])\n\nledger_in = [\n    \"  inv-101 ; hn ; 135.000 đ \",\n    \"INV102 ; dn ; 45,000 VND\",\n    \"\",\n    \"INV-103 ; hcm ; 0\",\n    \"INV-104 ; hn ; 200.000\",\n    \"inv-104 ; hn ; 999.000\",\n    \"IN-105 ; hn ; 50.000\",\n    \"INV-106 ;  ; 80.000\",\n    \"INV-107 ; dn ; 12.5 đ\",\n    \"INV-108 ; hcm\",\n    \"INV-109 ; dn ; 100²\",\n    \"INV-110 ; hn ; 1.250.000 ₫\",\n]\nbank_in = [\n    \"INV-101 | 135,000 VND\",\n    \"inv-102 | 45000\",\n    \"   \",\n    \"INV103 | 0 đ\",\n    \"INV-104 | 250.000\",\n    \"INV-104 | 200.000\",\n    \"INV--111 | 30.000\",\n    \"INV-112 | 90.000\",\n    \"INV-113 | bad\",\n    \"INV-114\",\n]\n\nledger_copy = list(ledger_in)\nbank_copy = list(bank_in)\nres = reconcile(ledger_in, bank_in)\nprint(\"matched:\", res[\"matched\"])\nprint(\"only_ledger:\", res[\"only_ledger\"])\nprint(\"only_bank:\", res[\"only_bank\"])\nprint(\"mismatch:\", res[\"mismatch\"])\nfor r in res[\"rejected\"]:\n    print(\"rejected:\", r)\nprint(\"empty:\", reconcile([], []))\nprint(\"unchanged:\", ledger_in == ledger_copy and bank_in == bank_copy)\n",
   "rubric": [
    [
     "code_norm",
     "Normalizes valid invoice codes and rejects malformed prefixes or double hyphens",
     "Chuẩn hoá đúng mã hoá đơn và từ chối tiền tố sai hoặc hai dấu gạch nối",
     1
    ],
    [
     "vnd_parse",
     "Parses Vietnamese currency formats strictly including 0, rejecting decimals, mixed separators, and superscripts",
     "Đọc chặt định dạng tiền Việt gồm cả số 0, từ chối số thập phân, trộn dấu phân cách và chữ số mũ",
     1
    ],
    [
     "validation",
     "Applies ledger and bank validation rules in exact order while keeping first valid duplicate and accurate 1-based line numbers",
     "Kiểm lỗi ledger và bank đúng thứ tự, giữ bản ghi đầu khi trùng mã và giữ đúng số dòng từ 1",
     1
    ],
    [
     "reconcile",
     "Produces sorted matched, only_ledger, only_bank, and mismatch outputs without mutating inputs",
     "Trả đúng các nhóm matched, only_ledger, only_bank, mismatch đã sắp xếp và không sửa dữ liệu đầu vào",
     1
    ]
   ],
   "sai": [
    [
     "lstrip_prefix_bug",
     "    if not text.startswith(\"INV\"):\n        return None\n    rest = text.removeprefix(\"INV\").removeprefix(\"-\")",
     "    rest = text.lstrip(\"INV-\")"
    ],
    [
     "isdigit_accepts_superscript",
     "        if not group or not (group.isascii() and group.isdecimal()):",
     "        if not group or not group.isdigit():"
    ],
    [
     "zero_treated_as_falsy",
     "        if amount is None:\n            rejected.append((\"ledger\", line_no, \"amount\"))",
     "        if not amount:\n            rejected.append((\"ledger\", line_no, \"amount\"))"
    ],
    [
     "skip_three_digit_group_check",
     "        for group in groups[1:]:\n            if len(group) != 3:\n                return None",
     "        pass"
    ],
    [
     "overwrite_duplicate_ledger",
     "        if code in ledger:\n            rejected.append((\"ledger\", line_no, \"duplicate\"))\n            continue\n        ledger[code] = (region, amount)",
     "        ledger[code] = (region, amount)"
    ]
   ],
   "dung": [
    [
     "all_generator_group_check",
     "    if len(groups) > 1:\n        if len(groups[0]) > 3:\n            return None\n        for group in groups[1:]:\n            if len(group) != 3:\n                return None",
     "    if len(groups) > 1 and (\n        len(groups[0]) > 3 or not all(len(g) == 3 for g in groups[1:])\n    ):\n        return None"
    ],
    [
     "loop_reconcile_sets",
     "    only_ledger = [\n        (c, ledger[c][0], ledger[c][1])\n        for c in sorted(ledger.keys() - bank.keys())\n    ]",
     "    only_ledger = sorted(\n        (c, region, amt)\n        for c, (region, amt) in ledger.items()\n        if c not in bank\n    )"
    ]
   ],
   "ket_qua": "codes: ['INV-001', 'INV-002', None, None, None, None]\namounts: [1250000, 45000, 0, None, None, None, None, None]\nmatched: ['INV-101', 'INV-102', 'INV-103']\nonly_ledger: [('INV-110', 'HN', 1250000)]\nonly_bank: [('INV-112', 90000)]\nmismatch: [('INV-104', 'HN', 200000, 250000)]\nrejected: ('ledger', 6, 'duplicate')\nrejected: ('ledger', 7, 'code')\nrejected: ('ledger', 8, 'region')\nrejected: ('ledger', 9, 'amount')\nrejected: ('ledger', 10, 'fields')\nrejected: ('ledger', 11, 'amount')\nrejected: ('bank', 6, 'duplicate')\nrejected: ('bank', 7, 'code')\nrejected: ('bank', 9, 'amount')\nrejected: ('bank', 10, 'fields')\nempty: {'matched': [], 'only_ledger': [], 'only_bank': [], 'mismatch': [], 'rejected': []}\nunchanged: True"
  },
  {
   "id": "PT1-B",
   "points": 4,
   "en": "<p>Build the core domain model for an order lifecycle using a frozen dataclass, class invariants, dunder methods, and notifier composition (standard library only). <code>OrderError</code> and <code>EventLog</code> are already provided at the top of the file.</p><ul><li><code>LineItem</code> (<code>@dataclass(frozen=True)</code>) with fields <code>sku: str</code>, <code>price: int</code>, <code>qty: int = 1</code>:<ul><li>In <code>__post_init__</code>, raise <code>ValueError</code> if <code>sku</code> is not a <code>str</code> with non-empty stripped content, if <code>price</code> is not an <code>int</code> (booleans must be rejected!) or <code>price &lt; 0</code>, or if <code>qty</code> is not an <code>int</code> (booleans must be rejected!) or <code>qty &lt;= 0</code>.</li><li>Property <code>subtotal</code> returns <code>self.price * self.qty</code>.</li></ul></li><li><code>Order</code> with allowed state transitions already defined in <code>Order.TRANSITIONS</code>:<ul><li><code>__init__(self, order_id, notifier=None)</code> initializes an empty order whose history starts at <code>(\"draft\",)</code>. Each order must have its own item storage.</li><li>Properties: <code>status</code> returns the latest state in history; <code>history</code> returns a <code>tuple[str, ...]</code> of all states visited so far; <code>total</code> returns the sum of all item subtotals (<code>0</code> if empty).</li><li><code>add_item(self, item)</code>: raise <code>OrderError</code> if <code>self.status != \"draft\"</code>. If an item with the same <code>item.sku</code> is already in the order: raise <code>OrderError</code> if its <code>price != item.price</code> (leaving the order unchanged); otherwise merge quantities in place using <code>replace()</code> while keeping original SKU insertion order. If new, append it.</li><li><code>transition(self, new_status)</code>: raise <code>OrderError</code> if <code>new_status</code> is not in <code>self.TRANSITIONS.get(self.status, set())</code>, or if <code>new_status == \"confirmed\"</code> and the order has no items (<code>len(self) == 0</code>). Append <code>new_status</code> to history. If <code>notifier</code> is not <code>None</code> and <code>new_status</code> is one of <code>\"shipped\"</code>, <code>\"delivered\"</code>, or <code>\"cancelled\"</code>, call <code>notifier.send(self.order_id, new_status)</code>.</li><li>Dunder methods: <code>__len__</code> returns total item quantity (sum of <code>qty</code>); <code>__contains__(self, sku)</code> returns whether that SKU is in the order; <code>__iter__</code> yields each <code>LineItem</code> in insertion order; <code>__repr__</code> returns <code>f\"Order({self.order_id!r}, status={self.status!r}, items={len(self)}, total={self.total})\"</code>.</li></ul></li></ul>",
   "vi": "<p>Xây dựng mô hình lõi cho vòng đời đơn hàng sử dụng dataclass đóng băng, luật bất biến trong class, dunder method và composition cho bộ gửi thông báo (chỉ dùng thư viện chuẩn). <code>OrderError</code> và <code>EventLog</code> đã cho sẵn ở đầu tệp.</p><ul><li><code>LineItem</code> (<code>@dataclass(frozen=True)</code>) có các trường <code>sku: str</code>, <code>price: int</code>, <code>qty: int = 1</code>:<ul><li>Trong <code>__post_init__</code>, ném <code>ValueError</code> nếu <code>sku</code> không phải <code>str</code> hoặc rỗng sau khi <code>strip()</code>, nếu <code>price</code> không phải <code>int</code> (phải từ chối <code>bool</code>!) hoặc <code>price &lt; 0</code>, hoặc nếu <code>qty</code> không phải <code>int</code> (phải từ chối <code>bool</code>!) hoặc <code>qty &lt;= 0</code>.</li><li>Property <code>subtotal</code> trả về <code>self.price * self.qty</code>.</li></ul></li><li><code>Order</code> có bảng chuyển trạng thái cho sẵn trong <code>Order.TRANSITIONS</code>:<ul><li><code>__init__(self, order_id, notifier=None)</code> khởi tạo đơn rỗng với lịch sử bắt đầu bằng <code>(\"draft\",)</code>. Mỗi đơn phải có nơi lưu món hàng riêng.</li><li>Các property: <code>status</code> trả về trạng thái mới nhất trong lịch sử; <code>history</code> trả về <code>tuple[str, ...]</code> các trạng thái đã qua; <code>total</code> trả về tổng <code>subtotal</code> các món (<code>0</code> nếu rỗng).</li><li><code>add_item(self, item)</code>: ném <code>OrderError</code> nếu <code>self.status != \"draft\"</code>. Nếu <code>item.sku</code> đã có trong đơn: ném <code>OrderError</code> nếu <code>price != item.price</code> (giữ nguyên đơn cũ); ngược lại gộp số lượng tại vị trí cũ bằng <code>replace()</code> để giữ nguyên thứ tự thêm SKU. Nếu chưa có thì thêm vào cuối.</li><li><code>transition(self, new_status)</code>: ném <code>OrderError</code> nếu <code>new_status</code> không nằm trong <code>self.TRANSITIONS.get(self.status, set())</code>, hoặc nếu <code>new_status == \"confirmed\"</code> mà đơn đang rỗng (<code>len(self) == 0</code>). Thêm <code>new_status</code> vào lịch sử. Nếu <code>notifier</code> khác <code>None</code> và <code>new_status</code> thuộc <code>(\"shipped\", \"delivered\", \"cancelled\")</code>, gọi <code>notifier.send(self.order_id, new_status)</code>.</li><li>Dunder method: <code>__len__</code> trả về tổng số lượng món (tổng <code>qty</code>); <code>__contains__(self, sku)</code> kiểm tra SKU có trong đơn không; <code>__iter__</code> duyệt từng <code>LineItem</code> theo thứ tự thêm ban đầu; <code>__repr__</code> trả về <code>f\"Order({self.order_id!r}, status={self.status!r}, items={len(self)}, total={self.total})\"</code>.</li></ul></li></ul>",
   "cho": "from dataclasses import dataclass, replace\n\n\nclass OrderError(Exception):\n    \"\"\"Raised when an order rule or state transition is violated.\"\"\"\n\n\nclass EventLog:\n    \"\"\"Simple notifier used for testing composition.\"\"\"\n\n    def __init__(self):\n        self.events = []\n\n    def send(self, order_id, status):\n        self.events.append((order_id, status))\n",
   "viet": "@dataclass(frozen=True)\nclass LineItem:\n    sku: str\n    price: int\n    qty: int = 1\n\n    def __post_init__(self):\n        # write your solution here\n        pass\n\n    @property\n    def subtotal(self) -> int:\n        # write your solution here\n        pass\n\n\nclass Order:\n    TRANSITIONS = {\n        \"draft\": {\"confirmed\", \"cancelled\"},\n        \"confirmed\": {\"shipped\", \"cancelled\"},\n        \"shipped\": {\"delivered\"},\n        \"delivered\": set(),\n        \"cancelled\": set(),\n    }\n\n    def __init__(self, order_id: str, notifier=None):\n        # write your solution here\n        pass\n\n    @property\n    def status(self) -> str:\n        # write your solution here\n        pass\n\n    @property\n    def history(self) -> tuple[str, ...]:\n        # write your solution here\n        pass\n\n    @property\n    def total(self) -> int:\n        # write your solution here\n        pass\n\n    def add_item(self, item: LineItem) -> None:\n        # write your solution here\n        pass\n\n    def transition(self, new_status: str) -> None:\n        # write your solution here\n        pass\n\n    def __len__(self) -> int:\n        # write your solution here\n        pass\n\n    def __contains__(self, sku: str) -> bool:\n        # write your solution here\n        pass\n\n    def __iter__(self):\n        # write your solution here\n        pass\n\n    def __repr__(self) -> str:\n        # write your solution here\n        pass\n",
   "giai": "@dataclass(frozen=True)\nclass LineItem:\n    sku: str\n    price: int\n    qty: int = 1\n\n    def __post_init__(self):\n        if not isinstance(self.sku, str) or not self.sku.strip():\n            raise ValueError(\"sku must be a non-empty string\")\n        if isinstance(self.price, bool) or not isinstance(self.price, int) or self.price < 0:\n            raise ValueError(\"price must be a non-negative int\")\n        if isinstance(self.qty, bool) or not isinstance(self.qty, int) or self.qty <= 0:\n            raise ValueError(\"qty must be a positive int\")\n\n    @property\n    def subtotal(self) -> int:\n        return self.price * self.qty\n\n\nclass Order:\n    TRANSITIONS = {\n        \"draft\": {\"confirmed\", \"cancelled\"},\n        \"confirmed\": {\"shipped\", \"cancelled\"},\n        \"shipped\": {\"delivered\"},\n        \"delivered\": set(),\n        \"cancelled\": set(),\n    }\n    NOTIFY_ON = (\"shipped\", \"delivered\", \"cancelled\")\n\n    def __init__(self, order_id: str, notifier=None):\n        self.order_id = order_id\n        self._notifier = notifier\n        self._items = []\n        self._history = (\"draft\",)\n\n    @property\n    def status(self) -> str:\n        return self._history[-1]\n\n    @property\n    def history(self) -> tuple[str, ...]:\n        return self._history\n\n    @property\n    def total(self) -> int:\n        return sum(item.subtotal for item in self._items)\n\n    def add_item(self, item: LineItem) -> None:\n        if self.status != \"draft\":\n            raise OrderError(f\"{self.order_id}: cannot modify in {self.status}\")\n        for idx, existing in enumerate(self._items):\n            if existing.sku == item.sku:\n                if existing.price != item.price:\n                    raise OrderError(f\"{self.order_id}: price conflict for {item.sku}\")\n                self._items[idx] = replace(existing, qty=existing.qty + item.qty)\n                return\n        self._items.append(item)\n\n    def transition(self, new_status: str) -> None:\n        if new_status not in self.TRANSITIONS.get(self.status, set()):\n            raise OrderError(f\"{self.order_id}: {self.status} -> {new_status}\")\n        if new_status == \"confirmed\" and len(self) == 0:\n            raise OrderError(f\"{self.order_id}: cannot confirm empty order\")\n        self._history += (new_status,)\n        if self._notifier is not None and new_status in self.NOTIFY_ON:\n            self._notifier.send(self.order_id, new_status)\n\n    def __len__(self) -> int:\n        return sum(item.qty for item in self._items)\n\n    def __contains__(self, sku: str) -> bool:\n        return any(item.sku == sku for item in self._items)\n\n    def __iter__(self):\n        return iter(self._items)\n\n    def __repr__(self) -> str:\n        return (\n            f\"Order({self.order_id!r}, status={self.status!r}, \"\n            f\"items={len(self)}, total={self.total})\"\n        )\n",
   "chay": "bad_items = [\n    (\"\", 10_000, 1),\n    (\"   \", 10_000, 1),\n    (\"TEA\", -1, 1),\n    (\"TEA\", 10_000, 0),\n    (\"TEA\", False, 1),\n    (\"TEA\", 10_000, True),\n    (\"TEA\", 10.5, 1),\n]\nrejected_items = []\nfor args in bad_items:\n    try:\n        LineItem(*args)\n    except ValueError:\n        rejected_items.append(args)\nprint(\"rejected_items:\", len(rejected_items))\n\nlog = EventLog()\no1 = Order(\"ORD-1\", notifier=log)\no2 = Order(\"ORD-2\", notifier=log)\no3 = Order(\"ORD-3\")\n\nprint(\"empty_bool:\", bool(o1), len(o1), o1.total)\no1.add_item(LineItem(\"TEA\", 15_000, 2))\no1.add_item(LineItem(\"GIFT\", 0))\no1.add_item(LineItem(\"TEA\", 15_000, 1))\nprint(\"o1_draft:\", repr(o1))\nprint(\"o2_isolated:\", len(o2), o2.total)\nprint(\"in_check:\", \"TEA\" in o1, \"GIFT\" in o1, \"CAKE\" in o1)\nprint(\"iter_skus:\", [(i.sku, i.qty, i.subtotal) for i in o1])\n\ntry:\n    o1.add_item(LineItem(\"TEA\", 20_000, 1))\n    print(\"conflict: missed\")\nexcept OrderError:\n    print(\"conflict: caught\", len(o1), o1.total)\n\ntry:\n    o2.transition(\"confirmed\")\n    print(\"empty_confirm: missed\")\nexcept OrderError:\n    print(\"empty_confirm: caught\", o2.status)\n\no2.transition(\"cancelled\")\no3.transition(\"cancelled\")\nprint(\"o2_cancelled:\", repr(o2), o2.history)\n\no1.transition(\"confirmed\")\ntry:\n    o1.add_item(LineItem(\"CAKE\", 30_000, 1))\n    print(\"add_after_confirm: missed\")\nexcept OrderError:\n    print(\"add_after_confirm: caught\", len(o1))\n\no1.transition(\"shipped\")\ntry:\n    o1.transition(\"cancelled\")\n    print(\"cancel_shipped: missed\")\nexcept OrderError:\n    print(\"cancel_shipped: caught\", o1.status)\n\no1.transition(\"delivered\")\ntry:\n    o1.transition(\"shipped\")\n    print(\"reopen_delivered: missed\")\nexcept OrderError:\n    print(\"reopen_delivered: caught\", o1.status)\n\nprint(\"o1_final:\", repr(o1), o1.history, isinstance(o1.history, tuple))\nprint(\"events:\", log.events)\n",
   "rubric": [
    [
     "line_item",
     "Validates LineItem fields in __post_init__ (including rejecting booleans) and computes subtotal",
     "Kiểm tra đúng các trường LineItem trong __post_init__ (gồm chặn kiểu bool) và tính đúng subtotal",
     1
    ],
    [
     "item_rules",
     "Enforces draft-only edits, merges matching SKUs in order, rejects price conflicts, and keeps per-instance state",
     "Chỉ cho thêm món khi đang draft, gộp SKU cùng giá đúng thứ tự, chặn lệch giá và tách riêng dữ liệu từng đơn",
     1
    ],
    [
     "lifecycle",
     "Enforces state transitions, blocks confirming empty orders, keeps immutable tuple history, and notifies on shipped/delivered/cancelled",
     "Kiểm đúng bảng chuyển trạng thái, chặn xác nhận đơn rỗng, giữ lịch sử dạng tuple và gửi thông báo đúng sự kiện",
     1
    ],
    [
     "dunders",
     "Implements __len__, __contains__, __iter__, and __repr__ accurately",
     "Cài đặt chính xác __len__, __contains__, __iter__ và __repr__",
     1
    ]
   ],
   "sai": [
    [
     "bool_accepted_as_int",
     "        if isinstance(self.price, bool) or not isinstance(self.price, int) or self.price < 0:\n            raise ValueError(\"price must be a non-negative int\")\n        if isinstance(self.qty, bool) or not isinstance(self.qty, int) or self.qty <= 0:",
     "        if not isinstance(self.price, int) or self.price < 0:\n            raise ValueError(\"price must be a non-negative int\")\n        if not isinstance(self.qty, int) or self.qty <= 0:"
    ],
    [
     "len_counts_skus_not_qty",
     "    def __len__(self) -> int:\n        return sum(item.qty for item in self._items)",
     "    def __len__(self) -> int:\n        return len(self._items)"
    ],
    [
     "allow_confirm_empty_order",
     "        if new_status == \"confirmed\" and len(self) == 0:\n            raise OrderError(f\"{self.order_id}: cannot confirm empty order\")",
     "        pass"
    ],
    [
     "shared_class_items_list",
     "    NOTIFY_ON = (\"shipped\", \"delivered\", \"cancelled\")\n\n    def __init__(self, order_id: str, notifier=None):\n        self.order_id = order_id\n        self._notifier = notifier\n        self._items = []",
     "    NOTIFY_ON = (\"shipped\", \"delivered\", \"cancelled\")\n    _items = []\n\n    def __init__(self, order_id: str, notifier=None):\n        self.order_id = order_id\n        self._notifier = notifier"
    ],
    [
     "notify_on_all_transitions",
     "        if self._notifier is not None and new_status in self.NOTIFY_ON:",
     "        if self._notifier is not None:"
    ],
    [
     "allow_add_after_confirm",
     "        if self.status != \"draft\":\n            raise OrderError(f\"{self.order_id}: cannot modify in {self.status}\")",
     "        pass"
    ]
   ],
   "dung": [
    [
     "dict_backed_items",
     "        self._items = []\n        self._history = (\"draft\",)\n\n    @property\n    def status(self) -> str:\n        return self._history[-1]\n\n    @property\n    def history(self) -> tuple[str, ...]:\n        return self._history\n\n    @property\n    def total(self) -> int:\n        return sum(item.subtotal for item in self._items)\n\n    def add_item(self, item: LineItem) -> None:\n        if self.status != \"draft\":\n            raise OrderError(f\"{self.order_id}: cannot modify in {self.status}\")\n        for idx, existing in enumerate(self._items):\n            if existing.sku == item.sku:\n                if existing.price != item.price:\n                    raise OrderError(f\"{self.order_id}: price conflict for {item.sku}\")\n                self._items[idx] = replace(existing, qty=existing.qty + item.qty)\n                return\n        self._items.append(item)\n\n    def transition(self, new_status: str) -> None:\n        if new_status not in self.TRANSITIONS.get(self.status, set()):\n            raise OrderError(f\"{self.order_id}: {self.status} -> {new_status}\")\n        if new_status == \"confirmed\" and len(self) == 0:\n            raise OrderError(f\"{self.order_id}: cannot confirm empty order\")\n        self._history += (new_status,)\n        if self._notifier is not None and new_status in self.NOTIFY_ON:\n            self._notifier.send(self.order_id, new_status)\n\n    def __len__(self) -> int:\n        return sum(item.qty for item in self._items)\n\n    def __contains__(self, sku: str) -> bool:\n        return any(item.sku == sku for item in self._items)\n\n    def __iter__(self):\n        return iter(self._items)",
     "        self._items = {}\n        self._history = (\"draft\",)\n\n    @property\n    def status(self) -> str:\n        return self._history[-1]\n\n    @property\n    def history(self) -> tuple[str, ...]:\n        return self._history\n\n    @property\n    def total(self) -> int:\n        return sum(item.subtotal for item in self._items.values())\n\n    def add_item(self, item: LineItem) -> None:\n        if self.status != \"draft\":\n            raise OrderError(f\"{self.order_id}: cannot modify in {self.status}\")\n        existing = self._items.get(item.sku)\n        if existing is not None:\n            if existing.price != item.price:\n                raise OrderError(f\"{self.order_id}: price conflict for {item.sku}\")\n            self._items[item.sku] = replace(existing, qty=existing.qty + item.qty)\n        else:\n            self._items[item.sku] = item\n\n    def transition(self, new_status: str) -> None:\n        if new_status not in self.TRANSITIONS.get(self.status, set()):\n            raise OrderError(f\"{self.order_id}: {self.status} -> {new_status}\")\n        if new_status == \"confirmed\" and len(self) == 0:\n            raise OrderError(f\"{self.order_id}: cannot confirm empty order\")\n        self._history += (new_status,)\n        if self._notifier is not None and new_status in self.NOTIFY_ON:\n            self._notifier.send(self.order_id, new_status)\n\n    def __len__(self) -> int:\n        return sum(item.qty for item in self._items.values())\n\n    def __contains__(self, sku: str) -> bool:\n        return sku in self._items\n\n    def __iter__(self):\n        return iter(self._items.values())"
    ]
   ],
   "ket_qua": "rejected_items: 7\nempty_bool: False 0 0\no1_draft: Order('ORD-1', status='draft', items=4, total=45000)\no2_isolated: 0 0\nin_check: True True False\niter_skus: [('TEA', 3, 45000), ('GIFT', 1, 0)]\nconflict: caught 4 45000\nempty_confirm: caught draft\no2_cancelled: Order('ORD-2', status='cancelled', items=0, total=0) ('draft', 'cancelled')\nadd_after_confirm: caught 4\ncancel_shipped: caught shipped\nreopen_delivered: caught delivered\no1_final: Order('ORD-1', status='delivered', items=4, total=45000) ('draft', 'confirmed', 'shipped', 'delivered') True\nevents: [('ORD-2', 'cancelled'), ('ORD-1', 'shipped'), ('ORD-1', 'delivered')]"
  }
 ]
});
