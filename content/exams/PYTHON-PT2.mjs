/**
 * Python: đề PT2. Soạn 25/12/2026 từ bài học của khoá (chương 5 tới 8), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/PYTHON-PT2.mjs --apply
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
 "thuTu": 2,
 "ma": "PT2",
 "tu": 5,
 "den": 8,
 "tenEn": "Files, Project Tooling, Testing with pytest, and Resilient HTTP Clients",
 "tenVi": "Tệp tin, đóng gói dự án, kiểm thử pytest và gọi HTTP API bền vững",
 "moTaEn": "Covers exception handling, context managers, files, configuration, logging, time zones, uv packaging, static checks, pytest, and resilient httpx clients across Chapters 5 to 8. Focuses on real debugging, data cleaning, testing, and API integration scenarios in Python 3.15.",
 "moTaVi": "Đánh giá kiến thức Chương 5 đến Chương 8 về xử lý ngoại lệ, context manager, tệp tin, cấu hình, logging, múi giờ, dự án uv, kiểm tĩnh, pytest và gọi HTTP API bằng httpx. Tập trung vào các tình huống xử lý dữ liệu bẩn, gỡ lỗi, kiểm thử và tích hợp API thực tế trong Python 3.15.",
 "cau": [
  {
   "ch": 5,
   "nguon": "py-5-1-exception",
   "en": "<p>Look at this handler for batch rows:</p><pre><code>def process(x):\n    if x &gt; 100:\n        raise ValueError(\"limit exceeded\")\n    return x * 2\n\ndef handle(raw):\n    try:\n        val = int(raw)\n    except ValueError:\n        return \"bad_input\"\n    else:\n        return process(val)</code></pre><p>What happens when you call <code>handle(\"abc\")</code> and then <code>handle(\"200\")</code>?</p>",
   "vi": "<p>Xét hàm xử lý từng dòng dữ liệu sau:</p><pre><code>def process(x):\n    if x &gt; 100:\n        raise ValueError(\"limit exceeded\")\n    return x * 2\n\ndef handle(raw):\n    try:\n        val = int(raw)\n    except ValueError:\n        return \"bad_input\"\n    else:\n        return process(val)</code></pre><p>Chuyện gì xảy ra khi gọi <code>handle(\"abc\")</code> rồi gọi <code>handle(\"200\")</code>?</p>",
   "pa": [
    [
     "<code>handle(\"abc\")</code> returns <code>\"bad_input\"</code>; <code>handle(\"200\")</code> raises <code>ValueError(\"limit exceeded\")</code>.",
     "<code>handle(\"abc\")</code> trả về <code>\"bad_input\"</code>; <code>handle(\"200\")</code> ném <code>ValueError(\"limit exceeded\")</code>."
    ],
    [
     "Both calls return <code>\"bad_input\"</code> because <code>except ValueError</code> guards both <code>try</code> and <code>else</code>.",
     "Cả hai lời gọi trả về <code>\"bad_input\"</code> vì <code>except ValueError</code> bắt lỗi ở cả <code>try</code> và <code>else</code>."
    ],
    [
     "<code>handle(\"abc\")</code> returns <code>\"bad_input\"</code>; <code>handle(\"200\")</code> returns <code>None</code> on error in <code>else</code>.",
     "<code>handle(\"abc\")</code> trả về <code>\"bad_input\"</code>; <code>handle(\"200\")</code> trả về <code>None</code> khi lỗi trong <code>else</code>."
    ],
    [
     "Both calls raise <code>ValueError</code> because <code>return</code> inside <code>except</code> is ignored when <code>else</code> is present.",
     "Cả hai lời gọi ném <code>ValueError</code> vì <code>return</code> trong <code>except</code> bị bỏ qua khi có thêm khối <code>else</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The <code>else</code> block runs only when <code>try</code> succeeds without an exception, and exceptions raised inside <code>else</code> are not caught by the preceding <code>except</code>. That is why keeping <code>try</code> narrow to <code>int(raw)</code> prevents business errors from <code>process(val)</code> from being disguised as <code>\"bad_input\"</code>. Many learners mistakenly think <code>except</code> covers the whole <code>try/else</code> structure.",
   "gtVi": "Khối <code>else</code> chỉ chạy khi khối <code>try</code> không có lỗi, và ngoại lệ phát sinh bên trong <code>else</code> không bị nhánh <code>except</code> phía trên bắt. Nhờ giữ <code>try</code> thật ngắn quanh <code>int(raw)</code>, lỗi nghiệp vụ từ <code>process(val)</code> không bị đánh tráo thành <code>\"bad_input\"</code>. Nhiều người mới hay lầm tưởng <code>except</code> bọc luôn cả khối <code>else</code>."
  },
  {
   "ch": 5,
   "nguon": "py-5-2-context-manager",
   "en": "<p>A developer writes a custom context manager to guard a shared lock:</p><pre><code>from contextlib import contextmanager\nstate = {\"locked\": False}\n\n@contextmanager\ndef hold_lock():\n    state[\"locked\"] = True\n    yield\n    state[\"locked\"] = False\n\ntry:\n    with hold_lock():\n        raise RuntimeError(\"disk full\")\nexcept RuntimeError:\n    pass\nprint(state[\"locked\"])</code></pre><p>What does this script print, and how should <code>hold_lock</code> be fixed?</p>",
   "vi": "<p>Một lập trình viên tự viết context manager để giữ ổ khoá dùng chung:</p><pre><code>from contextlib import contextmanager\nstate = {\"locked\": False}\n\n@contextmanager\ndef hold_lock():\n    state[\"locked\"] = True\n    yield\n    state[\"locked\"] = False\n\ntry:\n    with hold_lock():\n        raise RuntimeError(\"disk full\")\nexcept RuntimeError:\n    pass\nprint(state[\"locked\"])</code></pre><p>Đoạn mã in ra gì, và cần sửa <code>hold_lock</code> thế nào?</p>",
   "pa": [
    [
     "Prints <code>True</code>; wrap <code>yield</code> in <code>try/finally</code> so cleanup always runs.",
     "In ra <code>True</code>; phải bọc <code>yield</code> trong <code>try/finally</code> để phần dọn dẹp luôn chạy."
    ],
    [
     "Prints <code>False</code>; <code>@contextmanager</code> always runs lines after <code>yield</code> automatically.",
     "In ra <code>False</code>; <code>@contextmanager</code> luôn tự chạy các dòng sau <code>yield</code> như có <code>finally</code>."
    ],
    [
     "Prints <code>True</code>; add a second <code>yield</code> after resetting the lock so errors resume cleanly.",
     "In ra <code>True</code>; thêm một dòng <code>yield</code> thứ hai sau khi mở khoá để generator chạy tiếp khi có lỗi."
    ],
    [
     "Raises <code>StopIteration</code> because <code>RuntimeError</code> cannot leave a <code>@contextmanager</code> generator.",
     "Ném <code>StopIteration</code> vì <code>RuntimeError</code> không thể đi ra khỏi generator gắn <code>@contextmanager</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When an exception happens inside a <code>with</code> block, <code>@contextmanager</code> throws it into the generator right at the <code>yield</code> line, skipping everything below it unless guarded by <code>try/finally</code>. Therefore <code>state[\"locked\"]</code> remains <code>True</code> and the lock leaks. Adding a second <code>yield</code> is invalid because a context manager generator must yield exactly once.",
   "gtVi": "Khi có ngoại lệ trong khối <code>with</code>, <code>@contextmanager</code> ném lỗi đó vào đúng dòng <code>yield</code>, làm bỏ qua toàn bộ mã phía sau nếu không bọc bằng <code>try/finally</code>. Vì thế <code>state[\"locked\"]</code> vẫn là <code>True</code> và khoá không bao giờ được nhả. Thêm một dòng <code>yield</code> thứ hai là sai quy tắc vì generator của <code>@contextmanager</code> chỉ được <code>yield</code> đúng một lần."
  },
  {
   "ch": 5,
   "nguon": "py-5-3-file-json",
   "en": "<p>An upload endpoint tries to block path traversal with the code below:</p><pre><code>from pathlib import Path\n\nBASE = Path(\"/srv/uploads\").resolve()\n\ndef save_path(filename: str) -&gt; Path:\n    if \"..\" in filename:\n        raise ValueError(\"invalid name\")\n    return (BASE / filename).resolve()</code></pre><p>Which input still escapes <code>BASE</code>, and what is the reliable check?</p>",
   "vi": "<p>Một endpoint tải tệp lên cố chặn lỗi path traversal bằng đoạn mã sau:</p><pre><code>from pathlib import Path\n\nBASE = Path(\"/srv/uploads\").resolve()\n\ndef save_path(filename: str) -&gt; Path:\n    if \"..\" in filename:\n        raise ValueError(\"invalid name\")\n    return (BASE / filename).resolve()</code></pre><p>Đầu vào nào vẫn thoát được khỏi <code>BASE</code>, và phép kiểm nào mới chắc chắn?</p>",
   "pa": [
    [
     "<code>\"/etc/passwd\"</code> replaces <code>BASE</code> completely; check <code>target.is_relative_to(BASE)</code> after calling <code>resolve()</code>.",
     "<code>\"/etc/passwd\"</code> thay thế hoàn toàn <code>BASE</code>; cần kiểm tra <code>target.is_relative_to(BASE)</code> sau khi đã gọi <code>resolve()</code>."
    ],
    [
     "<code>\"a/b/photo.jpg\"</code> escapes <code>BASE</code> because <code>/</code> creates parent directories; check <code>\"/\" not in filename</code> instead.",
     "<code>\"a/b/photo.jpg\"</code> thoát khỏi <code>BASE</code> vì dấu <code>/</code> tạo thư mục cha; chỉ cần kiểm tra <code>\"/\" not in filename</code>."
    ],
    [
     "No input can escape because <code>Path.resolve()</code> forces the joined path to stay inside <code>BASE</code> once <code>\"..\"</code> is rejected.",
     "Không đầu vào nào thoát được vì <code>Path.resolve()</code> ép đường dẫn đã ghép luôn nằm trong <code>BASE</code> khi đã chặn <code>\"..\"</code>."
    ],
    [
     "<code>\"/etc/passwd\"</code> escapes <code>BASE</code>; fix it by calling <code>BASE.joinpath(filename)</code> instead of the <code>/</code> operator.",
     "<code>\"/etc/passwd\"</code> thoát khỏi <code>BASE</code>; sửa bằng cách dùng <code>BASE.joinpath(filename)</code> thay cho toán tử <code>/</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In <code>pathlib</code>, joining an absolute path like <code>\"/etc/passwd\"</code> discards everything to its left, whether you use <code>/</code> or <code>joinpath()</code>, and it contains no <code>\"..\"</code>. Checking <code>target.is_relative_to(BASE)</code> on the resolved path catches both absolute paths and <code>..</code> escapes (or even better, generate your own safe filename). Using <code>joinpath()</code> behaves identically to <code>/</code> and does not fix the bug.",
   "gtVi": "Trong <code>pathlib</code>, ghép một đường dẫn tuyệt đối như <code>\"/etc/passwd\"</code> sẽ bỏ toàn bộ phần đứng trước nó bất kể dùng <code>/</code> hay <code>joinpath()</code>, mà chuỗi này lại không hề chứa <code>\"..\"</code>. Kiểm tra <code>target.is_relative_to(BASE)</code> sau khi <code>resolve()</code> bắt được cả đường dẫn tuyệt đối lẫn <code>..</code> (tốt hơn nữa là tự sinh tên tệp mới). Đổi sang <code>joinpath()</code> không giải quyết được vì nó hoạt động y hệt toán tử <code>/</code>."
  },
  {
   "ch": 5,
   "nguon": "py-5-4-env-config",
   "en": "<p>A container starts with <code>API_URL=https://prod.example</code> set in its real environment, while a stray <code>.env</code> file in the working directory contains:</p><pre><code>API_URL=https://staging.example\nTIMEOUT=30</code></pre><p>Your startup script calls <code>load_dotenv()</code> (from <code>python-dotenv</code>) with default arguments. What is in <code>os.environ</code> right afterward?</p>",
   "vi": "<p>Một container khởi động với biến môi trường thật <code>API_URL=https://prod.example</code>, nhưng thư mục chạy lại sót tệp <code>.env</code> có nội dung:</p><pre><code>API_URL=https://staging.example\nTIMEOUT=30</code></pre><p>Script khởi động gọi <code>load_dotenv()</code> (từ <code>python-dotenv</code>) với tham số mặc định. Ngay sau đó <code>os.environ</code> chứa gì?</p>",
   "pa": [
    [
     "<code>API_URL</code> stays <code>\"https://prod.example\"</code>, and <code>TIMEOUT</code> is added as the string <code>\"30\"</code>.",
     "<code>API_URL</code> giữ nguyên <code>\"https://prod.example\"</code>, còn <code>TIMEOUT</code> được thêm dạng chuỗi <code>\"30\"</code>."
    ],
    [
     "<code>API_URL</code> becomes <code>\"https://staging.example\"</code> from <code>.env</code>, and <code>TIMEOUT</code> becomes the integer <code>30</code>.",
     "<code>API_URL</code> bị ghi đè thành <code>\"https://staging.example\"</code> từ <code>.env</code>, còn <code>TIMEOUT</code> đổi thành số <code>30</code>."
    ],
    [
     "<code>load_dotenv()</code> raises <code>ValueError</code> on conflicting keys so the service refuses to mix two environments.",
     "<code>load_dotenv()</code> ném <code>ValueError</code> khi gặp khoá trùng để dịch vụ dừng ngay thay vì trộn hai môi trường."
    ],
    [
     "<code>API_URL</code> stays <code>\"https://prod.example\"</code>, and <code>TIMEOUT</code> is skipped on any key conflict.",
     "<code>API_URL</code> giữ nguyên <code>\"https://prod.example\"</code>, còn <code>TIMEOUT</code> bị bỏ qua vì có khoá trùng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "By default <code>load_dotenv()</code> uses <code>override=False</code>, so existing process environment variables always win over values in <code>.env</code>, while missing variables like <code>TIMEOUT</code> are loaded as strings. Remember that <code>os.environ</code> only stores strings, so <code>\"30\"</code> is never auto-converted to <code>int</code>. Many developers mistakenly expect <code>.env</code> to overwrite system variables.",
   "gtVi": "Mặc định <code>load_dotenv()</code> chạy với <code>override=False</code>, nên biến môi trường thật luôn thắng tệp <code>.env</code>, còn biến chưa có như <code>TIMEOUT</code> sẽ được nạp dưới dạng chuỗi. Mọi giá trị trong <code>os.environ</code> đều là chuỗi nên <code>\"30\"</code> không tự biến thành số nguyên. Nhiều người hay lầm tưởng tệp <code>.env</code> sẽ ghi đè biến của hệ thống."
  },
  {
   "ch": 5,
   "nguon": "py-5-5-logging",
   "en": "<p>At the top of <code>main.py</code>, importing a third-party module triggers <code>logging.warning(\"cache cold\")</code>. Ten lines later, <code>main.py</code> runs:</p><pre><code>logging.basicConfig(level=logging.INFO, format=\"%(asctime)s %(message)s\")\nlogging.info(\"batch started\")</code></pre><p>When the script runs, <code>batch started</code> never appears and your custom format is missing. Why, and how do you fix it?</p>",
   "vi": "<p>Đầu tệp <code>main.py</code>, một lệnh import thư viện ngoài vô tình chạy <code>logging.warning(\"cache cold\")</code>. Mười dòng sau, <code>main.py</code> gọi:</p><pre><code>logging.basicConfig(level=logging.INFO, format=\"%(asctime)s %(message)s\")\nlogging.info(\"batch started\")</code></pre><p>Khi chạy script, dòng <code>batch started</code> không hiện và định dạng của bạn mất hút. Vì sao, và sửa thế nào?</p>",
   "pa": [
    [
     "<code>logging.warning()</code> already attached a root handler, so <code>basicConfig()</code> is ignored; pass <code>force=True</code> or configure first.",
     "<code>logging.warning()</code> đã gắn sẵn handler gốc khiến <code>basicConfig()</code> bị bỏ qua; cần truyền <code>force=True</code> hoặc cấu hình trước."
    ],
    [
     "<code>logging.info()</code> only writes to files unless <code>stream=sys.stdout</code> is passed to <code>basicConfig()</code>.",
     "<code>logging.info()</code> chỉ ghi ra tệp trừ khi bạn truyền <code>stream=sys.stdout</code> vào <code>basicConfig()</code>."
    ],
    [
     "<code>logging.warning()</code> locks the root logger at <code>WARNING</code> for the rest of the process.",
     "<code>logging.warning()</code> khoá cứng root logger ở mức <code>WARNING</code> suốt phần còn lại của tiến trình."
    ],
    [
     "<code>basicConfig()</code> only applies to named loggers created with <code>getLogger(__name__)</code> and ignores calls made directly on the top-level <code>logging</code> module.",
     "<code>basicConfig()</code> chỉ có tác dụng với logger tạo bằng <code>getLogger(__name__)</code> và không áp dụng cho các lệnh gọi trực tiếp trên module <code>logging</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Calling module-level <code>logging.warning()</code> implicitly runs <code>basicConfig()</code> if the root logger has no handlers yet, adding a default handler at level <code>WARNING</code>. Subsequent <code>basicConfig()</code> calls do nothing unless you pass <code>force=True</code> (or configure logging before any library logs). It does not permanently lock the level—<code>force=True</code> or explicit <code>setLevel()</code> changes it cleanly.",
   "gtVi": "Gọi <code>logging.warning()</code> ở mức module sẽ âm thầm chạy <code>basicConfig()</code> nếu root logger chưa có handler, gắn handler mặc định ở mức <code>WARNING</code>. Mọi lời gọi <code>basicConfig()</code> sau đó đều bị bỏ qua không báo lỗi trừ khi có <code>force=True</code> hoặc cấu hình trước khi thư viện ghi log. Mức log không bị khoá cứng—dùng <code>force=True</code> hoặc <code>setLevel()</code> vẫn đổi bình thường."
  },
  {
   "ch": 5,
   "nguon": "py-5-6-datetime-regex",
   "en": "<p>What does the following Python snippet print?</p><pre><code>from datetime import datetime, timezone\nfrom zoneinfo import ZoneInfo\n\nVN = ZoneInfo(\"Asia/Ho_Chi_Minh\")\nutc_dt = datetime(2026, 12, 23, 10, 0, tzinfo=timezone.utc)\na = utc_dt.replace(tzinfo=VN)\nb = utc_dt.astimezone(VN)\nprint(a.hour, b.hour, a == b)</code></pre>",
   "vi": "<p>Đoạn mã Python sau in ra gì?</p><pre><code>from datetime import datetime, timezone\nfrom zoneinfo import ZoneInfo\n\nVN = ZoneInfo(\"Asia/Ho_Chi_Minh\")\nutc_dt = datetime(2026, 12, 23, 10, 0, tzinfo=timezone.utc)\na = utc_dt.replace(tzinfo=VN)\nb = utc_dt.astimezone(VN)\nprint(a.hour, b.hour, a == b)</code></pre>",
   "pa": [
    [
     "<code>10 17 False</code>",
     "<code>10 17 False</code>"
    ],
    [
     "<code>17 17 True</code>",
     "<code>17 17 True</code>"
    ],
    [
     "<code>10 17 True</code>",
     "<code>10 17 True</code>"
    ],
    [
     "<code>17 10 False</code>",
     "<code>17 10 False</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>replace(tzinfo=VN)</code> only swaps the time-zone label without adjusting the clock, turning 10:00 UTC into 10:00+07:00 (a different instant, seven hours earlier). <code>astimezone(VN)</code> converts the same instant to Vietnam time, giving 17:00+07:00, so <code>a == b</code> is <code>False</code>. Many learners confuse <code>replace()</code> with conversion and expect <code>17 17 True</code>.",
   "gtVi": "<code>replace(tzinfo=VN)</code> chỉ đổi nhãn múi giờ mà giữ nguyên con số trên đồng hồ, biến 10:00 UTC thành 10:00+07:00 (một thời điểm khác, sớm hơn 7 tiếng). Còn <code>astimezone(VN)</code> đổi đúng thời điểm đó sang giờ Việt Nam là 17:00+07:00, nên <code>a == b</code> là <code>False</code>. Nhiều người hay nhầm <code>replace()</code> cũng đổi giờ và chọn <code>17 17 True</code>."
  },
  {
   "ch": 6,
   "nguon": "py-6-1-uv",
   "en": "<p>You are onboarding a team to a Python application project managed with <code>uv</code>. Which TWO statements accurately describe how <code>uv</code> handles project files and dependencies? (Choose TWO)</p>",
   "vi": "<p>Bạn đang hướng dẫn nhóm dùng <code>uv</code> cho một dự án ứng dụng Python. Hai phát biểu nào sau đây mô tả đúng cách <code>uv</code> quản lý tệp dự án và thư viện phụ thuộc? (Chọn HAI)</p>",
   "pa": [
    [
     "Commit <code>pyproject.toml</code>, <code>uv.lock</code>, and <code>.python-version</code> to git, while ignoring <code>.venv/</code> because <code>uv sync</code> rebuilds it.",
     "Đưa <code>pyproject.toml</code>, <code>uv.lock</code> và <code>.python-version</code> vào git, còn <code>.venv/</code> thì bỏ qua vì <code>uv sync</code> tự dựng lại."
    ],
    [
     "Tools installed with <code>uv add --dev</code> live in a dev dependency group so users installing your package do not pull in linters or test runners.",
     "Công cụ cài bằng <code>uv add --dev</code> nằm ở nhóm phụ thuộc dev để người cài ứng dụng không phải tải thêm linter hay công cụ test."
    ],
    [
     "After running <code>uv add httpx</code>, you must also run <code>pip freeze &gt; uv.lock</code> before committing so CI verifies package hashes.",
     "Sau khi chạy <code>uv add httpx</code>, bạn phải chạy thêm <code>pip freeze &gt; uv.lock</code> trước khi commit để CI có mã băm gói."
    ],
    [
     "Never commit <code>uv.lock</code> in an application repo because it only records wheels for the operating system where <code>uv lock</code> was run.",
     "Không bao giờ commit <code>uv.lock</code> trong dự án ứng dụng vì tệp này chỉ lưu được wheel cho đúng hệ điều hành lúc chạy <code>uv lock</code>."
    ],
    [
     "You must activate <code>.venv/bin/activate</code> before calling <code>uv run</code>, otherwise <code>uv run</code> executes the global system Python.",
     "Bạn bắt buộc phải kích hoạt <code>.venv/bin/activate</code> trước khi gọi <code>uv run</code>, nếu không lệnh này sẽ chạy Python toàn cục."
    ]
   ],
   "so_dung": 2,
   "gtEn": "In a <code>uv</code> project, <code>pyproject.toml</code>, <code>uv.lock</code>, and <code>.python-version</code> belong in git so every machine reproduces exact versions and hashes, while <code>.venv/</code> stays untracked. Adding linters or pytest with <code>--dev</code> places them in <code>[dependency-groups]</code> so production installs stay lean. Unlike <code>pip freeze</code>, <code>uv.lock</code> is cross-platform and updated automatically by <code>uv add</code>, and <code>uv run</code> uses the project environment without manual activation.",
   "gtVi": "Trong dự án <code>uv</code>, ba tệp <code>pyproject.toml</code>, <code>uv.lock</code> và <code>.python-version</code> cần đưa vào git để mọi máy tái lập đúng phiên bản và mã băm, còn <code>.venv/</code> không commit. Dùng <code>--dev</code> đưa linter và pytest vào <code>[dependency-groups]</code> để người dùng cuối không phải cài thừa. Khác với <code>pip freeze</code>, <code>uv.lock</code> hỗ trợ đa nền tảng và tự cập nhật khi chạy <code>uv add</code>, còn <code>uv run</code> không cần kích hoạt môi trường ảo thủ công."
  },
  {
   "ch": 6,
   "nguon": "py-6-2-type-hint",
   "en": "<p>You run <code>pyright</code> in <code>strict</code> mode on this file and get <strong>0 errors</strong>, even though <code>\"amuont\"</code> is misspelled:</p><pre><code>import json\n\ndef total_amount(payload: str) -&gt; int:\n    rows = json.loads(payload)\n    return sum(row[\"amuont\"] for row in rows)</code></pre><p>Why did <code>pyright</code> stay silent, and what fixes this blind spot?</p>",
   "vi": "<p>Bạn chạy <code>pyright</code> ở chế độ <code>strict</code> trên tệp sau và nhận <strong>0 lỗi</strong>, dù khoá <code>\"amuont\"</code> bị gõ sai chính tả:</p><pre><code>import json\n\ndef total_amount(payload: str) -&gt; int:\n    rows = json.loads(payload)\n    return sum(row[\"amuont\"] for row in rows)</code></pre><p>Vì sao <code>pyright</code> im lặng, và cách nào bịt được lỗ hổng này?</p>",
   "pa": [
    [
     "<code>json.loads()</code> returns <code>Any</code>, disabling downstream checks; validate into concrete types with Pydantic at the boundary.",
     "<code>json.loads()</code> trả về <code>Any</code> làm tắt kiểm kiểu phía sau; hãy kiểm sang kiểu cụ thể bằng Pydantic ngay cửa vào."
    ],
    [
     "<code>pyright</code> never checks dictionary string keys even in <code>strict</code> mode, including on <code>TypedDict</code>.",
     "<code>pyright</code> không bao giờ kiểm tên khoá chuỗi của dict kể cả ở chế độ <code>strict</code> hay trên <code>TypedDict</code>."
    ],
    [
     "Generator expressions inside <code>sum()</code> skip type checks; a <code>for</code> loop catches <code>\"amuont\"</code>.",
     "Biểu thức generator trong <code>sum()</code> bị bỏ qua kiểm kiểu; đổi sang vòng <code>for</code> sẽ bắt được <code>\"amuont\"</code>."
    ],
    [
     "<code>strict</code> mode only verifies function parameter and return annotations, not bodies; add <code># pyright: strict</code> on line 1 to inspect the body.",
     "Chế độ <code>strict</code> chỉ kiểm chữ ký tham số và kiểu trả về chứ không kiểm thân hàm; cần thêm <code># pyright: strict</code> ở dòng đầu để soát thân hàm."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Any</code> spreads silently: because <code>json.loads()</code> returns <code>Any</code>, iterating over <code>rows</code> gives <code>row: Any</code>, so any key lookup or operation passes unchecked. Validating incoming JSON into concrete types (such as Pydantic models) stops <code>Any</code> at the edge. The claim that <code>pyright</code> never checks dict keys is false—it catches misspelled keys on <code>TypedDict</code> reliably.",
   "gtVi": "Kiểu <code>Any</code> lây lan âm thầm: vì <code>json.loads()</code> trả về <code>Any</code>, biến <code>row</code> cũng mang kiểu <code>Any</code> nên mọi phép truy cập khoá đều được cho qua. Kiểm dữ liệu JSON ngay cửa vào sang kiểu cụ thể (như model Pydantic) sẽ chặn <code>Any</code> từ đầu. Phương án nói <code>pyright</code> không kiểm tên khoá là sai—với <code>TypedDict</code> nó bắt lỗi gõ nhầm khoá ngay lập tức."
  },
  {
   "ch": 6,
   "nguon": "py-6-3-pyright-ruff",
   "en": "<p>A pull request fails CI on two checks: <code>ruff check</code> flags <code>S607</code> on a safe fixed-command <code>subprocess.run([\"ls\", \"-l\"], check=True)</code> call, and <code>ruff format --check</code> reports unformatted files. A teammate adds a bare <code># noqa</code> to that line and changes CI to run <code>ruff format</code> without <code>--check</code>. What is wrong with both changes?</p>",
   "vi": "<p>Một pull request bị đỏ CI ở hai bước: <code>ruff check</code> báo lỗi <code>S607</code> ở dòng <code>subprocess.run([\"ls\", \"-l\"], check=True)</code> hợp lệ, còn <code>ruff format --check</code> báo tệp chưa định dạng. Một bạn thêm <code># noqa</code> trần vào dòng đó và sửa CI thành chạy <code>ruff format</code> bỏ <code>--check</code>. Cả hai cách sửa sai ở đâu?</p>",
   "pa": [
    [
     "Bare <code># noqa</code> hides future bugs on that line (use <code># noqa: S607</code> with a reason), and <code>ruff format</code> rewrites files on the CI runner and exits 0.",
     "<code># noqa</code> trần che luôn lỗi sau này trên dòng đó (phải ghi <code># noqa: S607</code> kèm lý do), còn <code>ruff format</code> sửa tệp trên CI rồi thoát mã 0."
    ],
    [
     "<code># noqa</code> disables linting for every remaining line in the file, and <code>ruff format</code> without <code>--check</code> crashes in CI because runners have read-only filesystems.",
     "<code># noqa</code> tắt kiểm tra cho toàn bộ phần còn lại của tệp phía dưới, còn <code>ruff format</code> bỏ <code>--check</code> sẽ lỗi trên CI vì máy chạy không cho ghi tệp."
    ],
    [
     "<code>ruff</code> ignores <code># noqa</code> on security rules in group <code>S</code>, and <code>ruff format --check</code> only validates import ordering rather than code spacing.",
     "<code>ruff</code> không cho bỏ qua nhóm luật bảo mật <code>S</code> bằng <code># noqa</code>, còn <code>ruff format --check</code> chỉ kiểm thứ tự import chứ không kiểm khoảng trắng."
    ],
    [
     "<code># noqa</code> is only read by <code>pyright</code> while <code>ruff</code> requires <code># type: ignore</code>, and <code>ruff format</code> commits reformatted files straight to the branch.",
     "<code># noqa</code> chỉ dành cho <code>pyright</code> còn <code>ruff</code> đòi <code># type: ignore</code>, và lệnh <code>ruff format</code> sẽ tự động commit tệp vừa định dạng lên nhánh."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Always scope suppressions to the exact rule code plus a brief reason (e.g. <code># noqa: S607</code>), because a bare <code># noqa</code> silently hides future unrelated errors on that line. In CI, <code>ruff format --check</code> exits with code 1 when formatting differs, whereas plain <code>ruff format</code> rewrites files in the temporary runner and exits 0, letting unformatted code merge.",
   "gtVi": "Ngoại lệ phải ghi rõ mã luật kèm lý do (như <code># noqa: S607</code>), vì <code># noqa</code> trần sẽ che kín mọi lỗi mới phát sinh sau này trên cùng dòng. Trong CI, <code>ruff format --check</code> thoát mã 1 nếu mã chưa đúng chuẩn, còn <code>ruff format</code> thường chỉ âm thầm sửa tệp tạm trên runner rồi thoát mã 0 nên mã xấu vẫn lọt vào nhánh chính."
  },
  {
   "ch": 6,
   "nguon": "py-6-4-cau-truc-du-an",
   "en": "<p>In a delivery tool structured under <code>src/delivery/</code>, business logic in <code>orders.py</code> imports <code>fetch_fee</code> from <code>partner_api.py</code> (which uses <code>httpx</code>). Now <code>partner_api.py</code> also needs the <code>Order</code> class from <code>orders.py</code>, causing a circular import and forcing unit tests of <code>orders.py</code> to touch HTTP code. What is the cleanest architectural fix?</p>",
   "vi": "<p>Trong công cụ đặt trong <code>src/delivery/</code>, phần nghiệp vụ ở <code>orders.py</code> đang import <code>fetch_fee</code> từ <code>partner_api.py</code> (dùng <code>httpx</code>). Nay <code>partner_api.py</code> cần thêm class <code>Order</code> từ <code>orders.py</code>, gây lỗi import vòng và khiến unit test của <code>orders.py</code> dính tới HTTP. Cách tổ chức nào sạch nhất?</p>",
   "pa": [
    [
     "Pass <code>fee_of: Callable[[str], int]</code> into <code>orders.py</code> instead of importing <code>partner_api.py</code>, and wire them in <code>cli.py</code>.",
     "Truyền <code>fee_of: Callable[[str], int]</code> vào <code>orders.py</code> thay vì import <code>partner_api.py</code>, rồi ráp lại ở <code>cli.py</code>."
    ],
    [
     "Move <code>Order</code> and <code>fetch_fee</code> into a shared <code>utils.py</code> module so both files can import it cleanly.",
     "Chuyển <code>Order</code> và <code>fetch_fee</code> vào một tệp <code>utils.py</code> dùng chung để cả hai tệp cùng import."
    ],
    [
     "Import <code>orders</code> and <code>partner_api</code> inside <code>__init__.py</code> so both load before any call.",
     "Import sẵn <code>orders</code> và <code>partner_api</code> trong <code>__init__.py</code> để cả hai nạp xong trước khi gọi."
    ],
    [
     "Replace <code>from delivery.partner_api import fetch_fee</code> with a relative import <code>from .partner_api import fetch_fee</code>, which Python evaluates lazily.",
     "Đổi <code>from delivery.partner_api import fetch_fee</code> thành import tương đối <code>from .partner_api import fetch_fee</code> để Python nạp lười."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Imports should point inwards from the edge to the core: <code>partner_api.py</code> and <code>cli.py</code> may import <code>orders.py</code>, never the reverse. Passing <code>fee_of</code> as a callable removes the circular import and lets unit tests pass a one-line lambda with no network. Relative imports are not lazy in Python, and dumping unrelated code into <code>utils.py</code> destroys module boundaries.",
   "gtVi": "Mũi tên import phải hướng từ rìa vào lõi: <code>partner_api.py</code> và <code>cli.py</code> được import <code>orders.py</code>, tuyệt đối không ngược lại. Truyền <code>fee_of</code> như một hàm vừa cắt đứt import vòng vừa giúp unit test đưa lambda giả vào mà không đụng mạng. Import tương đối trong Python không hề nạp lười, còn gom hết vào <code>utils.py</code> sẽ làm rối ranh giới module."
  },
  {
   "ch": 6,
   "nguon": "py-6-5-cli",
   "en": "<p>A scheduled shell script runs:</p><pre><code>saomai sync --token \"$API_TOKEN\" /var/inbox/*</code></pre><p>A security review flags two problems: other users on the host can read the token via <code>ps aux</code>, and a file named <code>--delete</code> placed in <code>/var/inbox/</code> could be parsed by <code>argparse</code> as a flag. How should you fix both?</p>",
   "vi": "<p>Một script chạy định kỳ gọi lệnh sau:</p><pre><code>saomai sync --token \"$API_TOKEN\" /var/inbox/*</code></pre><p>Đợt soát bảo mật chỉ ra hai lỗ hổng: người dùng khác trên máy thấy được token qua <code>ps aux</code>, và một tệp đặt tên <code>--delete</code> trong <code>/var/inbox/</code> có thể bị <code>argparse</code> hiểu nhầm thành cờ lệnh. Bạn sửa cả hai thế nào?</p>",
   "pa": [
    [
     "Read the token from an environment variable or file instead of a CLI flag, and place <code>--</code> before <code>/var/inbox/*</code> so names starting with <code>-</code> stay positional arguments.",
     "Đọc token từ biến môi trường hoặc tệp thay vì cờ dòng lệnh, và đặt dấu <code>--</code> trước <code>/var/inbox/*</code> để tên bắt đầu bằng <code>-</code> luôn là đối số vị trí."
    ],
    [
     "Pass the token as a positional argument instead of <code>--token</code> to hide it from <code>ps aux</code>, and wrap <code>/var/inbox/*</code> in double quotes so <code>argparse</code> ignores dashes.",
     "Truyền token làm đối số vị trí thay vì <code>--token</code> để ẩn khỏi <code>ps aux</code>, và bọc <code>/var/inbox/*</code> trong nháy kép để <code>argparse</code> bỏ qua dấu gạch ngang."
    ],
    [
     "Add <code>type=Path</code> to the file argument so <code>argparse</code> refuses option-like filenames, and set <code>metavar=\"HIDDEN\"</code> on <code>--token</code> to mask it in process lists.",
     "Thêm <code>type=Path</code> cho đối số tệp để <code>argparse</code> chặn tên giống cờ lệnh, và đặt <code>metavar=\"HIDDEN\"</code> cho <code>--token</code> để che khỏi danh sách tiến trình."
    ],
    [
     "Switch from <code>argparse</code> to <code>Typer</code>, which automatically hides any option named <code>--token</code> from <code>ps aux</code> and treats wildcard expansions strictly as paths.",
     "Chuyển từ <code>argparse</code> sang <code>Typer</code> vì thư viện này tự động ẩn mọi tuỳ chọn tên <code>--token</code> khỏi <code>ps aux</code> và luôn coi kết quả dấu <code>*</code> là đường dẫn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Every CLI argument—positional or option—is visible in process listings and shell history, so secrets belong in environment variables or protected files. Putting <code>--</code> before expanded filenames tells <code>argparse</code> that everything afterward is a positional argument, even if a filename begins with <code>--</code>. Neither <code>type=Path</code> nor <code>metavar</code> changes OS process visibility or option prefix parsing.",
   "gtVi": "Mọi đối số trên dòng lệnh—dù là tuỳ chọn hay đối số vị trí—đều lộ trong danh sách tiến trình và lịch sử shell, nên bí mật phải lấy từ biến môi trường hoặc tệp được bảo vệ. Dấu <code>--</code> báo cho <code>argparse</code> coi toàn bộ phần sau là đối số vị trí kể cả tên tệp bắt đầu bằng <code>--</code>. Cả <code>type=Path</code> lẫn <code>metavar</code> đều không che được <code>ps aux</code> hay ngăn hiểu nhầm cờ lệnh."
  },
  {
   "ch": 6,
   "nguon": "py-6-6-dong-goi",
   "en": "<p>You run <code>uv build</code>, test your CLI inside your project folder where everything passes, and email <code>dist/fees-1.0.0-py3-none-any.whl</code> to a colleague. On their machine it crashes with <code>ModuleNotFoundError: openpyxl</code> and <code>FileNotFoundError</code> for a template file. Why did your local check miss both, and what is the proper pre-release verification?</p>",
   "vi": "<p>Bạn chạy <code>uv build</code>, thử chạy CLI ngay trong thư mục dự án thấy ổn hết rồi gửi tệp <code>dist/fees-1.0.0-py3-none-any.whl</code> cho đồng nghiệp. Sang máy bạn ấy thì báo <code>ModuleNotFoundError: openpyxl</code> và <code>FileNotFoundError</code> ở tệp mẫu. Vì sao bước thử ở máy bạn bị lọt cả hai lỗi, và kiểm thế nào mới đúng?</p>",
   "pa": [
    [
     "The project folder hid missing deps and files via <code>.venv</code> and local paths; check with <code>zipfile -l</code> and run <code>uvx --from</code> in an empty folder.",
     "Thư mục dự án đã che lỗi nhờ <code>.venv</code> và đường dẫn cục bộ; hãy kiểm bằng <code>zipfile -l</code> rồi chạy <code>uvx --from</code> ở thư mục trống."
    ],
    [
     "<code>uv build</code> omits runtime dependencies unless <code>--bundle-deps</code> is passed to copy <code>openpyxl</code> in.",
     "<code>uv build</code> bỏ qua thư viện chạy nếu thiếu <code>--bundle-deps</code> để chép <code>openpyxl</code> vào tệp wheel."
    ],
    [
     "Pure-Python wheels (<code>py3-none-any</code>) cannot contain non-<code>.py</code> data files; ship the <code>.tar.gz</code> source distribution instead so installation unpacks templates.",
     "Wheel thuần Python (<code>py3-none-any</code>) không chứa được tệp dữ liệu khác đuôi <code>.py</code>; phải gửi gói mã nguồn <code>.tar.gz</code> để lúc cài mới giải nén được tệp mẫu."
    ],
    [
     "Your colleague skipped <code>uv sync</code> next to the wheel; send <code>uv.lock</code> alongside the <code>.whl</code> file.",
     "Đồng nghiệp chưa chạy <code>uv sync</code> cạnh tệp wheel; chỉ cần gửi thêm <code>uv.lock</code> đặt cạnh <code>.whl</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Testing inside the repo hides missing <code>dependencies</code> entries (present by chance in <code>.venv</code>) and missing package data (found via relative paths). Listing the zip archive confirms the exact packaged files, and <code>uvx --from ./....whl</code> in a clean directory installs the wheel into an isolated environment just like a user's machine. Wheels regularly include non-<code>.py</code> data files inside the package directory.",
   "gtVi": "Thử ngay trong thư mục dự án sẽ che mất lỗi quên khai báo trong <code>dependencies</code> (vì <code>.venv</code> tình cờ có sẵn) và lỗi thiếu tệp dữ liệu trong gói (vì tìm thấy qua đường dẫn tương đối). Xem danh sách tệp zip giúp kiểm tra nội dung đóng gói, còn chạy <code>uvx --from ./....whl</code> ở thư mục trống mô phỏng đúng máy sạch của người dùng. Wheel hoàn toàn chứa được tệp dữ liệu không phải <code>.py</code> nếu đặt trong thư mục package."
  },
  {
   "ch": 7,
   "nguon": "py-7-1-pytest-co-ban",
   "en": "<p>A pull request shows 100% line coverage from <code>pytest --cov=billing</code>, yet after deployment a bug in <code>apply_discount</code> allows negative discounts. Looking back at the CI log, every line of <code>apply_discount</code> ran, and <code>pytest</code> also printed a <code>DeprecationWarning</code> that was ignored. Which statement is true?</p>",
   "vi": "<p>Một pull request đạt 100% độ phủ dòng từ <code>pytest --cov=billing</code>, nhưng khi lên chạy thật thì hàm <code>apply_discount</code> lại cho lọt mức giảm giá âm. Xem lại log CI thấy mọi dòng của hàm đều đã chạy, và <code>pytest</code> còn in một dòng <code>DeprecationWarning</code> nhưng bị bỏ qua. Nhận định nào sau đây là đúng?</p>",
   "pa": [
    [
     "Coverage only shows executed lines, not checked edge cases; add negative-input assertions and set <code>filterwarnings = [\"error\"]</code>.",
     "Độ phủ chỉ báo dòng đã chạy, không bảo đảm đã kiểm ca biên; cần thêm <code>assert</code> cho số âm và đặt <code>filterwarnings = [\"error\"]</code>."
    ],
    [
     "Enabling <code>--cov-branch</code> guarantees all business rules hold because it fails any test missing assertions.",
     "Bật <code>--cov-branch</code> sẽ bảo đảm mọi luật nghiệp vụ đều đúng vì nó đánh trượt các test thiếu <code>assert</code>."
    ],
    [
     "A pytest function without an <code>assert</code> automatically fails, so the function must be outside <code>testpaths</code>.",
     "Hàm test không có câu lệnh <code>assert</code> sẽ tự báo đỏ, nên hàm này chắc chắn nằm ngoài <code>testpaths</code>."
    ],
    [
     "Setting <code>strict = true</code> in <code>[tool.pytest]</code> already converts <code>DeprecationWarning</code> into a test failure, so the warning must have come from a skipped test.",
     "Đặt <code>strict = true</code> trong <code>[tool.pytest]</code> vốn đã biến <code>DeprecationWarning</code> thành lỗi, nên cảnh báo đó chắc chắn phát ra từ một test bị bỏ qua."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Coverage tells you which lines or branches were never touched—a test with no <code>assert</code> at all can still reach 100% and pass in pytest. To catch deprecations before the next library upgrade breaks production, configure <code>filterwarnings = [\"error\"]</code> under <code>[tool.pytest]</code>. Neither <code>--cov-branch</code> nor <code>strict = true</code> replaces real assertions or turns warnings into errors on its own.",
   "gtVi": "Độ phủ chỉ chỉ ra dòng hay nhánh chưa từng được chạy qua—ngay cả một hàm test không có câu <code>assert</code> nào vẫn đạt 100% và chạy xanh trong pytest. Để chặn cảnh báo sớm trước khi lần nâng cấp sau làm hỏng chương trình, hãy cấu hình <code>filterwarnings = [\"error\"]</code> trong <code>[tool.pytest]</code>. Cả <code>--cov-branch</code> lẫn <code>strict = true</code> đều không thay thế được <code>assert</code> hay tự biến cảnh báo thành lỗi."
  },
  {
   "ch": 7,
   "nguon": "py-7-2-fixture",
   "en": "<p>Thirty tests across <code>tests/test_fees.py</code> and <code>tests/test_reports.py</code> each copy-paste an 8-field order dictionary even though each test only varies one field like <code>state=\"late\"</code>. You also want a test proving that <code>load_rows()</code> emits a <code>WARNING</code> log when it skips a malformed row. What is the cleanest pytest setup?</p>",
   "vi": "<p>Ba mươi bài test nằm rải ở <code>tests/test_fees.py</code> và <code>tests/test_reports.py</code> đều đang chép lại một dict đơn hàng 8 trường dù mỗi test chỉ đổi đúng một trường như <code>state=\"late\"</code>. Bạn cũng muốn viết test chứng minh <code>load_rows()</code> ghi log <code>WARNING</code> khi bỏ qua dòng lỗi. Cách tổ chức nào gọn và đúng chuẩn pytest nhất?</p>",
   "pa": [
    [
     "Put a factory fixture <code>make_order</code> in <code>tests/conftest.py</code> (no import needed) and assert on pytest's built-in <code>caplog</code> fixture.",
     "Đặt fixture hàm tạo <code>make_order</code> trong <code>tests/conftest.py</code> (không cần import) và kiểm log bằng fixture có sẵn <code>caplog</code>."
    ],
    [
     "Put a shared <code>DEFAULT_ORDER</code> dict in <code>conftest.py</code>, import it to mutate fields, and check logs with <code>capsys</code>.",
     "Đặt dict <code>DEFAULT_ORDER</code> chung trong <code>conftest.py</code>, import vào từng test để sửa và kiểm log bằng <code>capsys</code>."
    ],
    [
     "Create a <code>scope=\"session\"</code> fixture with <code>autouse=True</code> returning one order dict for all tests, and configure a <code>FileHandler</code> in <code>tests/data/</code> to read logs.",
     "Tạo fixture <code>scope=\"session\"</code> kèm <code>autouse=True</code> trả về một dict đơn hàng cho mọi test, rồi gắn <code>FileHandler</code> vào <code>tests/data/</code> để đọc log."
    ],
    [
     "Add <code>before_each()</code> in <code>tests/__init__.py</code> for a global <code>order</code>, and assert on <code>print()</code> instead of logs.",
     "Viết <code>before_each()</code> trong <code>tests/__init__.py</code> cho biến toàn cục <code>order</code>, rồi kiểm qua <code>print()</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Pytest automatically discovers fixtures in <code>tests/conftest.py</code> for all tests in that directory and below, with no explicit import. A factory fixture like <code>make_order(state=\"late\")</code> gives each test a fresh dict while highlighting only the relevant field, and <code>caplog</code> captures structured <code>logging</code> records cleanly. Mutating a shared dict or session-scoped object causes tests to bleed into each other.",
   "gtVi": "Pytest tự tìm fixture trong <code>tests/conftest.py</code> cho mọi tệp test cùng thư mục và bên dưới mà không cần import. Fixture dạng hàm tạo như <code>make_order(state=\"late\")</code> vừa cấp dict mới cho mỗi test vừa làm nổi rõ điểm đang kiểm, còn <code>caplog</code> bắt trực tiếp các bản ghi của module <code>logging</code>. Dùng chung một dict hay fixture phạm vi <code>session</code> rồi sửa trực tiếp sẽ làm các test ảnh hưởng lẫn nhau."
  },
  {
   "ch": 7,
   "nguon": "py-7-3-parametrize",
   "en": "<p>Your project has <code>strict = true</code> in <code>[tool.pytest]</code>. A known bug in <code>clean_phone(\"84912345678\")</code> cannot be fixed today, so you keep it in <code>@pytest.mark.parametrize</code> with <code>marks=pytest.mark.xfail(reason=\"ticket SM-88\")</code>. Two weeks later, a refactor fixes that bug. What happens on the next CI run?</p>",
   "vi": "<p>Dự án của bạn đặt <code>strict = true</code> trong <code>[tool.pytest]</code>. Có một lỗi đã biết ở <code>clean_phone(\"84912345678\")</code> chưa kịp sửa hôm nay, nên bạn giữ nó trong <code>@pytest.mark.parametrize</code> kèm <code>marks=pytest.mark.xfail(reason=\"ticket SM-88\")</code>. Hai tuần sau, một đợt refactor vô tình sửa xong lỗi đó. Lần chạy CI tiếp theo sẽ ra sao?</p>",
   "pa": [
    [
     "The case unexpectedly passes (<code>XPASS</code>) and CI turns red because <code>strict = true</code> treats an unexpected pass as a failure so the team remembers to remove <code>xfail</code>.",
     "Ca đó bất ngờ qua (<code>XPASS</code>) và CI báo đỏ vì <code>strict = true</code> coi việc qua ngoài dự kiến là lỗi để nhóm nhớ gỡ nhãn <code>xfail</code>."
    ],
    [
     "Pytest skips running any test case marked <code>xfail</code> until the mark is deleted, so CI stays green and never executes the new code on <code>\"84912345678\"</code>.",
     "Pytest bỏ qua không chạy bất kỳ ca nào gắn nhãn <code>xfail</code> cho tới khi xoá nhãn, nên CI vẫn xanh và không hề chạy mã mới trên <code>\"84912345678\"</code>."
    ],
    [
     "Pytest quietly reports the case as a normal <code>PASSED</code> test and drops the <code>xfail</code> note from output, leaving stale metadata in the test suite.",
     "Pytest lặng lẽ báo ca đó là <code>PASSED</code> bình thường và ẩn ghi chú <code>xfail</code> khỏi kết quả, để lại nhãn cũ thừa trong bộ test."
    ],
    [
     "CI fails immediately during collection because <code>strict = true</code> forbids using <code>xfail</code> unless you register <code>xfail</code> manually under <code>markers</code>.",
     "CI báo lỗi ngay từ bước gom test vì <code>strict = true</code> cấm dùng <code>xfail</code> nếu bạn không tự khai báo <code>xfail</code> trong mục <code>markers</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unlike <code>skip</code>, <code>xfail</code> still executes the test case on every run. When the bug is fixed and the assertion passes, pytest marks it <code>XPASS</code>; with <code>strict = true</code>, an <code>XPASS</code> fails the test suite so you remove the obsolete <code>xfail</code> mark and lock in the fix. <code>xfail</code> is a built-in mark and does not need manual registration.",
   "gtVi": "Khác với <code>skip</code>, <code>xfail</code> vẫn chạy ca test đó ở mọi lượt. Khi lỗi được sửa xong và <code>assert</code> đúng, pytest ghi nhận <code>XPASS</code>; nhờ có <code>strict = true</code>, trạng thái <code>XPASS</code> làm bộ test chuyển đỏ để bạn gỡ nhãn <code>xfail</code> cũ và giữ chặt bản sửa. <code>xfail</code> là nhãn có sẵn nên không cần tự khai báo trong <code>markers</code>."
  },
  {
   "ch": 7,
   "nguon": "py-7-3-parametrize",
   "en": "<p>Consider this pricing function tested only with ordinary numbers like <code>-1</code>, <code>0</code>, and <code>3.5</code>:</p><pre><code>def fee(weight: float) -&gt; int:\n    if weight &lt;= 0:\n        raise ValueError(\"weight must be positive\")\n    return 15_000 + round(max(0, weight - 2) * 5_000)</code></pre><p>What happens if a hostile JSON input supplies <code>float(\"nan\")</code> for <code>weight</code>?</p>",
   "vi": "<p>Xét hàm tính phí sau, trước giờ chỉ được test với các số quen thuộc như <code>-1</code>, <code>0</code> và <code>3.5</code>:</p><pre><code>def fee(weight: float) -&gt; int:\n    if weight &lt;= 0:\n        raise ValueError(\"weight must be positive\")\n    return 15_000 + round(max(0, weight - 2) * 5_000)</code></pre><p>Chuyện gì xảy ra nếu dữ liệu xấu truyền <code>float(\"nan\")</code> vào tham số <code>weight</code>?</p>",
   "pa": [
    [
     "It returns <code>15000</code> because comparisons with <code>nan</code> are <code>False</code>, bypassing <code>weight &lt;= 0</code> and <code>max</code>.",
     "Hàm trả về <code>15000</code> vì mọi so sánh với <code>nan</code> đều ra <code>False</code>, lọt qua cả <code>weight &lt;= 0</code> lẫn <code>max</code>."
    ],
    [
     "Raises <code>ValueError(\"weight must be positive\")</code> because Python treats <code>nan</code> as less than zero.",
     "Ném <code>ValueError(\"weight must be positive\")</code> vì Python coi <code>nan</code> nhỏ hơn 0 khi so sánh."
    ],
    [
     "Raises <code>TypeError</code> at <code>weight &lt;= 0</code> because <code>nan</code> cannot be ordered with integers.",
     "Ném <code>TypeError</code> ở dòng <code>weight &lt;= 0</code> vì không thể so sánh thứ tự giữa <code>nan</code> và số nguyên."
    ],
    [
     "Raises <code>ValueError</code> in <code>round()</code> because <code>max(0, float(\"nan\") - 2)</code> returns <code>nan</code>.",
     "Ném <code>ValueError</code> ở chỗ <code>round()</code> vì biểu thức <code>max(0, float(\"nan\") - 2)</code> trả về <code>nan</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Under IEEE 754 rules, <code>nan &lt;= 0</code> is <code>False</code>, and <code>max(0, nan)</code> evaluates <code>nan &gt; 0</code> (also <code>False</code>), returning <code>0</code> so the function returns <code>15000</code> without raising! Guard numeric boundaries with <code>not math.isfinite(weight) or weight &lt;= 0</code> and include nasty values like <code>nan</code> and <code>inf</code> in parametrized or Hypothesis tests.",
   "gtVi": "Theo chuẩn IEEE 754, <code>nan &lt;= 0</code> là <code>False</code>, và <code>max(0, nan)</code> kiểm <code>nan &gt; 0</code> (cũng <code>False</code>) nên trả về <code>0</code>, khiến hàm trả thẳng <code>15000</code> mà không báo lỗi. Cần chặn bằng <code>not math.isfinite(weight) or weight &lt;= 0</code> và đưa các giá trị khó chịu như <code>nan</code>, <code>inf</code> vào bảng <code>parametrize</code> hoặc test Hypothesis."
  },
  {
   "ch": 7,
   "nguon": "py-7-4-mock-pytest",
   "en": "<p>Look at these two pytest functions testing a module that reads <code>os.environ[\"OUT_DIR\"]</code>:</p><pre><code>def test_writes_report(tmp_path):\n    os.environ[\"OUT_DIR\"] = str(tmp_path)\n    assert build_report() == \"ok\"\n    del os.environ[\"OUT_DIR\"]\n\ndef test_missing_env_raises():\n    with pytest.raises(KeyError):\n        build_report()</code></pre><p>When <code>test_writes_report</code> fails its assertion, <code>test_missing_env_raises</code> fails too. Why, and what is the idiomatic pytest fix?</p>",
   "vi": "<p>Xét hai hàm test cho một module đọc <code>os.environ[\"OUT_DIR\"]</code>:</p><pre><code>def test_writes_report(tmp_path):\n    os.environ[\"OUT_DIR\"] = str(tmp_path)\n    assert build_report() == \"ok\"\n    del os.environ[\"OUT_DIR\"]\n\ndef test_missing_env_raises():\n    with pytest.raises(KeyError):\n        build_report()</code></pre><p>Hễ <code>test_writes_report</code> hỏng ở dòng <code>assert</code> là <code>test_missing_env_raises</code> cũng đỏ theo. Vì sao, và sửa theo cách chuẩn pytest thế nào?</p>",
   "pa": [
    [
     "The failed <code>assert</code> skips <code>del</code> so <code>OUT_DIR</code> leaks; use <code>monkeypatch.setenv(\"OUT_DIR\", str(tmp_path))</code> for automatic cleanup.",
     "<code>assert</code> hỏng làm bỏ qua lệnh <code>del</code> nên <code>OUT_DIR</code> bị tràn; hãy dùng <code>monkeypatch.setenv(\"OUT_DIR\", str(tmp_path))</code> để tự hoàn trả."
    ],
    [
     "<code>del os.environ[\"OUT_DIR\"]</code> only clears Python's cache; call <code>os.unsetenv(\"OUT_DIR\")</code> on the last line instead.",
     "<code>del os.environ[\"OUT_DIR\"]</code> chỉ xoá khỏi bộ đệm Python; hãy gọi <code>os.unsetenv(\"OUT_DIR\")</code> ở dòng cuối."
    ],
    [
     "Pytest runs both tests in parallel threads by default; give <code>tmp_path</code> a <code>scope=\"module\"</code> to serialize them.",
     "Mặc định pytest chạy hai test song song trên nhiều luồng; cần đặt <code>scope=\"module\"</code> cho <code>tmp_path</code> để chạy tuần tự."
    ],
    [
     "<code>tmp_path</code> persists environment variables set during a test into later tests in the same file; clear it by calling <code>monkeypatch.delenv(\"OUT_DIR\")</code> after the assertion.",
     "Fixture <code>tmp_path</code> lưu lại biến môi trường đặt trong test cho các test sau cùng tệp; cần gọi thêm <code>monkeypatch.delenv(\"OUT_DIR\")</code> ngay sau dòng <code>assert</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When an assertion raises <code>AssertionError</code>, any manual cleanup lines below it never run, so <code>OUT_DIR</code> stays set for subsequent tests. Pytest's <code>monkeypatch</code> fixture records every change from <code>setenv</code>, <code>delenv</code>, <code>setattr</code>, or <code>chdir</code> and automatically undoes it during teardown even when a test fails. Calling <code>monkeypatch.delenv</code> after a failing assertion would still be skipped.",
   "gtVi": "Khi <code>assert</code> ném <code>AssertionError</code>, mọi dòng dọn dẹp viết tay phía dưới đều bị bỏ qua khiến <code>OUT_DIR</code> tồn tại sang các test kế tiếp. Fixture <code>monkeypatch</code> ghi nhận mọi thay đổi từ <code>setenv</code>, <code>delenv</code>, <code>setattr</code> hay <code>chdir</code> và luôn tự khôi phục lúc dọn dẹp kể cả khi test đỏ. Đặt <code>monkeypatch.delenv</code> sau dòng <code>assert</code> vẫn sẽ bị bỏ qua khi <code>assert</code> lỗi."
  },
  {
   "ch": 7,
   "nguon": "py-7-5-lab",
   "en": "<p>You need to fix a rounding bug in a 3-year-old invoicing script that had no tests. You already wrote a passing golden test (<code>test_golden.py</code>) capturing its current output. A teammate suggests extracting pure functions and fixing the rounding formula in a single commit. Why is splitting those into separate steps safer?</p>",
   "vi": "<p>Bạn cần sửa lỗi làm tròn trong một script lập hoá đơn cũ ba năm nay chưa có test. Bạn đã viết xong một bài test lưới (<code>test_golden.py</code>) chạy xanh để giữ nguyên kết quả hiện tại. Đồng nghiệp rủ tách hàm thuần và sửa luôn công thức làm tròn trong cùng một commit cho nhanh. Vì sao tách làm hai bước riêng lại an toàn hơn?</p>",
   "pa": [
    [
     "A green net during extraction proves no behavior changed; fixing the formula then turns it red so you can verify every output diff.",
     "Lưới giữ xanh khi tách hàm chứng minh không đổi hành vi; sau đó sửa công thức sẽ làm nó đỏ có chủ ý để bạn soi từng dòng khác biệt."
    ],
    [
     "<code>test_golden.py</code> must remain green both during extraction and after the rounding fix; if it turns red when you fix the bug, your fix broke backwards compatibility.",
     "<code>test_golden.py</code> bắt buộc phải giữ xanh cả lúc tách hàm lẫn sau khi sửa lỗi làm tròn; nếu nó chuyển đỏ lúc sửa lỗi nghĩa là bản sửa đã phá vỡ tương thích."
    ],
    [
     "Pytest cannot execute a golden file test and a parametrized unit test in the same commit because both fixtures compete for the same <code>tmp_path</code> folder.",
     "Pytest không thể chạy cùng lúc bài test lưới ghi tệp và bài test tham số hoá trong cùng commit vì hai fixture sẽ ghi đè thư mục <code>tmp_path</code> của nhau."
    ],
    [
     "Splitting the commits makes pytest update the <code>EXPECTED</code> string inside <code>test_golden.py</code> automatically once the new unit tests pass.",
     "Tách thành hai commit giúp pytest tự động cập nhật chuỗi <code>EXPECTED</code> trong <code>test_golden.py</code> ngay khi các bài unit test mới chạy xanh."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Never change structure and behavior in the same step: if a refactor breaks something, a green golden net catches it immediately. Once the pure functions are safely extracted, fixing the bug intentionally makes the golden test fail so you can verify that only the intended lines changed before updating <code>EXPECTED</code>. Expecting the golden test to stay green after a real behavior change is a common misunderstanding.",
   "gtVi": "Không bao giờ đổi cấu trúc và đổi hành vi trong cùng một bước: khi tách hàm, lưới an toàn giữ xanh sẽ bắt ngay mọi sơ suất. Tới bước sửa lỗi nghiệp vụ, test lưới phải chuyển đỏ có chủ ý để bạn đối chiếu đúng những dòng cần đổi rồi mới cập nhật <code>EXPECTED</code>. Nghĩ rằng test lưới phải xanh mãi kể cả sau khi sửa hành vi là hiểu nhầm hay gặp."
  },
  {
   "ch": 8,
   "nguon": "py-8-1-requests-httpx",
   "en": "<p>A nightly job fetches 600 city reports with this loop:</p><pre><code>for city in cities:\n    r = httpx.get(f\"{base}/orders?city={city}\", verify=False)\n    process(r.json())</code></pre><p>It runs slowly, breaks on city names containing spaces or <code>&amp;</code>, and fails a security review. Which fix addresses all three problems?</p>",
   "vi": "<p>Một tác vụ chạy đêm lấy báo cáo 600 thành phố bằng vòng lặp sau:</p><pre><code>for city in cities:\n    r = httpx.get(f\"{base}/orders?city={city}\", verify=False)\n    process(r.json())</code></pre><p>Chương trình chạy chậm, lỗi khi tên thành phố có dấu cách hoặc <code>&amp;</code>, và bị chặn khi soát bảo mật. Cách sửa nào giải quyết đủ cả ba vấn đề?</p>",
   "pa": [
    [
     "Reuse one <code>httpx.Client(base_url=base, timeout=5)</code>, pass <code>params={\"city\": city}</code>, and remove <code>verify=False</code>.",
     "Dùng chung một <code>httpx.Client(base_url=base, timeout=5)</code>, truyền <code>params={\"city\": city}</code> và bỏ <code>verify=False</code>."
    ],
    [
     "Replace <code>httpx.get(...)</code> with <code>requests.get(f\"{base}/orders?city={city}\")</code> because <code>requests</code> reuses connections across top-level calls and enforces a 5-second default timeout.",
     "Đổi <code>httpx.get(...)</code> sang <code>requests.get(f\"{base}/orders?city={city}\")</code> vì <code>requests</code> tự tái sử dụng kết nối giữa các lời gọi và có sẵn giới hạn chờ 5 giây."
    ],
    [
     "Open a new <code>httpx.Client(timeout=None)</code> inside each loop iteration and send <code>json={\"city\": city}</code>.",
     "Mở mới <code>httpx.Client(timeout=None)</code> trong từng vòng lặp và gửi <code>json={\"city\": city}</code>."
    ],
    [
     "Keep <code>httpx.get</code> with <code>verify=False</code>, enable <code>follow_redirects=True</code>, and replace spaces with <code>\"%20\"</code>.",
     "Giữ <code>httpx.get</code> với <code>verify=False</code>, bật <code>follow_redirects=True</code> và tự thay dấu cách bằng <code>\"%20\"</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Calling <code>httpx.get()</code> inside a loop opens a fresh TCP/TLS connection on every iteration, whereas one <code>httpx.Client</code> reuses pooled connections; <code>params=</code> safely URL-encodes spaces and <code>&amp;</code>; and removing <code>verify=False</code> restores TLS certificate checks. Top-level <code>requests.get()</code> neither pools connections nor sets a default timeout (it waits forever).",
   "gtVi": "Gọi <code>httpx.get()</code> trong vòng lặp mở lại kết nối TCP và bắt tay TLS ở từng lượt, còn dùng một <code>httpx.Client</code> chung sẽ giữ bể kết nối; <code>params=</code> tự mã hoá an toàn dấu cách và <code>&amp;</code>; bỏ <code>verify=False</code> khôi phục kiểm tra chứng chỉ TLS. Ngược lại, <code>requests.get()</code> ở mức top-level vừa không giữ kết nối vừa không có timeout mặc định (chờ mãi mãi)."
  },
  {
   "ch": 8,
   "nguon": "py-8-2-loi-http",
   "en": "<p>Look at how two decorators are stacked on <code>fetch()</code>:</p><pre><code>import functools\nevents = []\n\ndef audit(fn):\n    @functools.wraps(fn)\n    def wrapper():\n        ok = False\n        try:\n            res = fn()\n            ok = True\n            return res\n        finally:\n            events.append((fn.__name__, ok))\n    return wrapper\n\ndef retry_three(fn):\n    @functools.wraps(fn)\n    def wrapper():\n        for i in range(3):\n            try:\n                return fn()\n            except RuntimeError:\n                if i == 2:\n                    raise\n    return wrapper\n\ncalls = 0\n@audit\n@retry_three\ndef fetch():\n    global calls\n    calls += 1\n    if calls &lt; 3:\n        raise RuntimeError(\"503\")\n    return \"ok\"\n\nfetch()\nprint(events)</code></pre><p>What does this script print?</p>",
   "vi": "<p>Xét thứ tự xếp chồng hai decorator trên hàm <code>fetch()</code>:</p><pre><code>import functools\nevents = []\n\ndef audit(fn):\n    @functools.wraps(fn)\n    def wrapper():\n        ok = False\n        try:\n            res = fn()\n            ok = True\n            return res\n        finally:\n            events.append((fn.__name__, ok))\n    return wrapper\n\ndef retry_three(fn):\n    @functools.wraps(fn)\n    def wrapper():\n        for i in range(3):\n            try:\n                return fn()\n            except RuntimeError:\n                if i == 2:\n                    raise\n    return wrapper\n\ncalls = 0\n@audit\n@retry_three\ndef fetch():\n    global calls\n    calls += 1\n    if calls &lt; 3:\n        raise RuntimeError(\"503\")\n    return \"ok\"\n\nfetch()\nprint(events)</code></pre><p>Đoạn mã này in ra gì?</p>",
   "pa": [
    [
     "<code>[('fetch', True)]</code>",
     "<code>[('fetch', True)]</code>"
    ],
    [
     "<code>[('fetch', False), ('fetch', False), ('fetch', True)]</code>",
     "<code>[('fetch', False), ('fetch', False), ('fetch', True)]</code>"
    ],
    [
     "<code>[('wrapper', True)]</code>",
     "<code>[('wrapper', True)]</code>"
    ],
    [
     "<code>[('fetch', False)]</code>",
     "<code>[('fetch', False)]</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Decorators are applied bottom-up: <code>fetch = audit(retry_three(fetch))</code>. So <code>audit</code> wraps the entire retry loop and records a single <code>('fetch', True)</code> once the third attempt succeeds, and <code>@functools.wraps</code> preserves the name <code>'fetch'</code> instead of <code>'wrapper'</code>. Three entries would only appear if <code>@retry_three</code> were placed above <code>@audit</code>.",
   "gtVi": "Decorator được áp từ dưới lên: <code>fetch = audit(retry_three(fetch))</code>. Vì vậy <code>audit</code> bọc trọn vòng lặp thử lại và chỉ ghi đúng một dòng <code>('fetch', True)</code> khi lần thử thứ ba thành công, đồng thời <code>@functools.wraps</code> giữ nguyên tên <code>'fetch'</code> thay vì <code>'wrapper'</code>. Chỉ khi đặt <code>@retry_three</code> lên trên <code>@audit</code> thì mới ghi đủ ba lần."
  },
  {
   "ch": 8,
   "nguon": "py-8-3-xac-thuc-api",
   "en": "<p>A partner API authenticates requests with a custom header <code>X-API-Key</code> instead of <code>Authorization</code>. You configure <code>httpx.Client(headers={\"X-API-Key\": key}, follow_redirects=True)</code>. During maintenance, an endpoint responds with <code>302 Found</code> pointing to <code>https://status.other.example/notice</code>. What happens to your key?</p>",
   "vi": "<p>Một API đối tác dùng header riêng <code>X-API-Key</code> thay cho <code>Authorization</code>. Bạn cấu hình <code>httpx.Client(headers={\"X-API-Key\": key}, follow_redirects=True)</code>. Khi bảo trì, endpoint trả mã <code>302 Found</code> chuyển hướng sang <code>https://status.other.example/notice</code>. Chuyện gì xảy ra với API key của bạn?</p>",
   "pa": [
    [
     "<code>httpx</code> sends <code>X-API-Key</code> to <code>status.other.example</code>: it strips <code>Authorization</code>, but cannot know your own header is a secret.",
     "<code>httpx</code> vẫn gửi <code>X-API-Key</code> sang <code>status.other.example</code>: nó gỡ <code>Authorization</code>, nhưng không biết header riêng của bạn là bí mật."
    ],
    [
     "<code>httpx</code> strips all <code>X-</code> headers whenever a redirect changes the hostname, keeping the key safe.",
     "<code>httpx</code> tự gỡ mọi header <code>X-</code> khi chuyển hướng sang tên miền khác nên khoá vẫn an toàn."
    ],
    [
     "<code>httpx</code> refuses to follow any 302 redirect when client-level default headers are set and raises <code>httpx.TooManyRedirects</code> instead.",
     "<code>httpx</code> từ chối đi theo chuyển hướng 302 khi client có gắn sẵn header mặc định và ném ra ngoại lệ <code>httpx.TooManyRedirects</code>."
    ],
    [
     "<code>httpx</code> masks <code>X-API-Key</code> on redirects just as it hides secrets inside <code>repr(client.headers)</code>.",
     "<code>httpx</code> tự che <code>X-API-Key</code> khi chuyển hướng, giống cách che bí mật trong <code>repr(client.headers)</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>httpx</code> knows to strip the standard <code>Authorization</code> header on cross-host redirects and redact it in <code>repr()</code>, but it has no way to know which custom headers like <code>X-API-Key</code> are secrets, so it forwards them to the redirect target. Leaving <code>follow_redirects</code> at its default <code>False</code> prevents authenticated clients from leaking custom keys to another host.",
   "gtVi": "<code>httpx</code> chỉ nhận biết header chuẩn <code>Authorization</code> để tự gỡ khi chuyển hướng sang tên miền khác và che trong <code>repr()</code>, còn header tự đặt như <code>X-API-Key</code> thì nó không biết là bí mật nên vẫn gửi theo sang đích mới. Giữ mặc định <code>follow_redirects=False</code> giúp client có xác thực không làm lộ khoá riêng sang máy chủ lạ."
  },
  {
   "ch": 8,
   "nguon": "py-8-4-httpx-async",
   "en": "<p>You fetch 5,000 orders using <code>httpx.AsyncClient(timeout=5, limits=httpx.Limits(max_connections=10))</code> by passing all 5,000 <code>client.get(...)</code> calls into a single <code>await asyncio.gather(...)</code>. Seconds later, thousands of calls fail with <code>httpx.PoolTimeout</code>. Why did that happen, and how do you fix it?</p>",
   "vi": "<p>Bạn lấy 5.000 đơn hàng bằng <code>httpx.AsyncClient(timeout=5, limits=httpx.Limits(max_connections=10))</code> bằng cách đưa cả 5.000 lời gọi <code>client.get(...)</code> vào cùng một <code>await asyncio.gather(...)</code>. Vài giây sau, hàng nghìn lời gọi chết với lỗi <code>httpx.PoolTimeout</code>. Vì sao, và sửa thế nào?</p>",
   "pa": [
    [
     "All 5,000 calls queued while their 5-second pool timeout ticked; limit concurrent starts with an <code>asyncio.Semaphore</code>.",
     "Cả 5.000 lời gọi cùng xếp hàng chờ bể khi đồng hồ 5 giây đã chạy; hãy giới hạn bằng <code>asyncio.Semaphore</code>."
    ],
    [
     "<code>max_connections=10</code> tells <code>AsyncClient</code> to shut down after 10 total requests; remove <code>limits</code> and open a new <code>AsyncClient</code> inside each task.",
     "<code>max_connections=10</code> khiến <code>AsyncClient</code> đóng luôn sau tổng cộng 10 request; cần bỏ <code>limits</code> và mở một <code>AsyncClient</code> mới trong từng task."
    ],
    [
     "<code>asyncio.gather()</code> runs sequentially when <code>limits</code> is set; switch to a regular <code>for</code> loop with <code>await</code>.",
     "<code>asyncio.gather()</code> tự chạy tuần tự khi đặt <code>limits</code>; hãy đổi sang vòng <code>for</code> thường với <code>await</code>."
    ],
    [
     "<code>PoolTimeout</code> means keep-alive closed; pass <code>return_exceptions=True</code> so <code>httpx</code> retries automatically.",
     "<code>PoolTimeout</code> là do đóng keep-alive; thêm <code>return_exceptions=True</code> để <code>httpx</code> tự thử lại."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Passing 5,000 coroutines straight to <code>gather()</code> starts all 5,000 at once: 10 acquire connections while 4,990 wait in the pool queue, quickly exceeding the 5-second pool timeout. Putting an <code>asyncio.Semaphore(10)</code> around <code>client.get()</code> ensures tasks wait before entering <code>httpx</code>'s timeout clock. Opening a new <code>AsyncClient</code> per task is an anti-pattern that wastes thousands of TLS handshakes.",
   "gtVi": "Đưa thẳng 5.000 coroutine vào <code>gather()</code> làm cả 5.000 chạy cùng lúc: 10 cái giữ kết nối còn 4.990 cái đứng xếp hàng trong khi đồng hồ timeout bể 5 giây đã đếm, dẫn tới <code>PoolTimeout</code>. Bọc lời gọi bằng <code>asyncio.Semaphore(10)</code> giúp các task chờ trước khi bước vào đồng hồ timeout của <code>httpx</code>. Mở <code>AsyncClient</code> mới cho từng task là bẫy tốn hàng nghìn lần bắt tay TLS."
  },
  {
   "ch": 8,
   "nguon": "py-8-5-phan-trang-han-muc",
   "en": "<p>You are building a client that downloads all pages from a rate-limited partner API (<code>?after=&lt;cursor&gt;</code> or <code>?page=&lt;n&gt;&amp;size=100</code>). Which TWO practices prevent silent data loss or runaway loops? (Choose TWO)</p>",
   "vi": "<p>Bạn đang viết client tải hết các trang từ một API đối tác có giới hạn tốc độ (<code>?after=&lt;cursor&gt;</code> hoặc <code>?page=&lt;n&gt;&amp;size=100</code>). Hai cách làm nào giúp tránh mất dữ liệu âm thầm hoặc vòng lặp vô tận? (Chọn HAI)</p>",
   "pa": [
    [
     "Track seen cursors and enforce a maximum page limit so a buggy server repeating the same <code>next</code> token stops with an error instead of looping all night.",
     "Lưu các cursor đã gặp và đặt chặn trên số trang để máy chủ bị lỗi lặp lại cùng một mã <code>next</code> sẽ dừng báo lỗi thay vì chạy suốt đêm."
    ],
    [
     "Measure inter-request pauses with <code>time.monotonic()</code> rather than <code>time.time()</code> so system clock adjustments cannot break your rate limiter.",
     "Đo khoảng nghỉ giữa các lời gọi bằng <code>time.monotonic()</code> thay vì <code>time.time()</code> để việc chỉnh giờ hệ thống không làm sai bộ giữ nhịp."
    ],
    [
     "Stop page-number pagination as soon as a page returns fewer than 100 items, because any short page guarantees there are no more records.",
     "Dừng phân trang theo số trang ngay khi một trang trả ít hơn 100 dòng, vì trang thiếu dòng luôn bảo đảm đã tới cuối dữ liệu."
    ],
    [
     "Write the updated cursor checkpoint to <code>state.json</code> before flushing the page's rows to disk so crashes never create duplicate lines.",
     "Ghi dấu trang cursor mới vào <code>state.json</code> trước khi ghi các dòng của trang xuống đĩa để khi sập không bao giờ sinh dòng trùng."
    ],
    [
     "Read the API's <code>total</code> field only on page 1 and ignore it on later pages, because comparing <code>total</code> on every page doubles API traffic.",
     "Chỉ đọc trường <code>total</code> ở trang 1 và bỏ qua ở các trang sau, vì so sánh <code>total</code> trên mọi trang sẽ làm tăng gấp đôi số lời gọi API."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Never trust a remote cursor with an unbounded <code>while True</code>: tracking seen cursors and capping page count stops broken pagination loops, and <code>time.monotonic()</code> guarantees a clock that never jumps backwards. Stopping on a short page breaks when a server silently caps page size below what you requested, and updating the bookmark before saving data risks permanently skipping a page on crash.",
   "gtVi": "Không bao giờ tin máy chủ bằng vòng <code>while True</code> không phanh: nhớ các cursor đã gặp cùng chặn trên số trang sẽ ngăn lặp vô tận, còn <code>time.monotonic()</code> bảo đảm đồng hồ luôn tiến đều. Dừng ngay ở trang thiếu dòng dễ mất dữ liệu khi máy chủ tự hạ kích thước trang tối đa, còn ghi dấu trang trước khi lưu dữ liệu xuống đĩa sẽ làm mất hẳn một trang nếu chương trình sập giữa chừng."
  },
  {
   "ch": 8,
   "nguon": "py-8-6-lab",
   "en": "<p>Your partner client combines a rate limiter (<code>pace.wait()</code>) and a retry wrapper (<code>@retry</code>) for a partner that counts rate-limit strikes. Currently you call <code>pace.wait()</code> outside the retry wrapper (once per page), and during bursts of fast <code>500</code>/<code>503</code> errors the partner records strikes. Why does placing <code>pace.wait()</code> inside the retried fetch function fix this?</p>",
   "vi": "<p>Client gọi đối tác của bạn kết hợp bộ giữ nhịp (<code>pace.wait()</code>) và lớp thử lại (<code>@retry</code>) cho một đối tác có đếm số lần gọi vượt tốc độ. Hiện bạn đang gọi <code>pace.wait()</code> bên ngoài lớp thử lại (mỗi trang một lần), và khi gặp loạt lỗi <code>500</code>/<code>503</code> trả về nhanh thì đối tác vẫn phạt vi phạm tốc độ. Vì sao đưa <code>pace.wait()</code> vào bên trong hàm được thử lại sẽ hết lỗi này?</p>",
   "pa": [
    [
     "Each retry attempt also passes through <code>pace.wait()</code>, keeping fast error retries within the per-second limit.",
     "Mỗi lần thử lại cũng đi qua <code>pace.wait()</code>, giữ các lần thử sau lỗi nhanh không vượt hạn mức mỗi giây."
    ],
    [
     "Calling <code>pace.wait()</code> inside the retried function disables exponential backoff and replaces it with a constant interval between retries.",
     "Đặt <code>pace.wait()</code> bên trong hàm được thử lại sẽ tắt cơ chế lùi dần theo hàm mũ và thay bằng một khoảng chờ cố định giữa các lần thử."
    ],
    [
     "<code>@retry</code> runs retries on another thread, so outside <code>pace.wait()</code> cannot share <code>time.monotonic()</code>.",
     "<code>@retry</code> chạy trên luồng riêng nên <code>pace.wait()</code> bên ngoài không dùng chung <code>time.monotonic()</code>."
    ],
    [
     "Putting <code>pace.wait()</code> inside parses <code>Retry-After</code> automatically and cancels the decorator's sleep.",
     "Đưa <code>pace.wait()</code> vào trong sẽ tự đọc <code>Retry-After</code> và huỷ phần ngủ của decorator."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When <code>pace.wait()</code> sits outside retry, only the first attempt for a page is throttled; subsequent retries (for example with a short backoff or <code>Retry-After: 0</code>) can fire faster than the partner's per-second limit. Placing <code>pace.wait()</code> inside the retried <code>_get_page</code> function guarantees that every single HTTP attempt respects the pace while keeping retry backoff intact.",
   "gtVi": "Khi <code>pace.wait()</code> đứng ngoài lớp thử lại, chỉ lần gọi đầu tiên của mỗi trang được giữ nhịp; các lần thử lại sau đó (ví dụ khi khoảng lùi ngắn hơn nhịp cho phép hoặc gặp <code>Retry-After: 0</code>) có thể bắn nhanh hơn giới hạn mỗi giây của đối tác. Đặt <code>pace.wait()</code> ngay trong hàm <code>_get_page</code> bảo đảm mọi lần gửi request đều giữ đúng nhịp mà không làm mất cơ chế lùi dần."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT2-A",
   "points": 4,
   "en": "<p>Build the core cleaner <code>clean_table(text, target_month)</code> for messy branch CSV exports using only the Python standard library. <code>TableError</code>, <code>INVISIBLE</code>, and <code>COLUMN_ALIASES</code> are provided at the top of the file.</p><p>Implement <code>clean_table(text: str, target_month: tuple[int, int]) -&gt; tuple[list[dict[str, object]], list[tuple[int, str, str]], int]</code> following these exact rules:</p><ol><li><strong>CSV parsing:</strong> Strip a leading UTF-8 BOM (<code>\\ufeff</code>) if present. Detect the delimiter from the first line of <code>text</code> that contains at least one character in <code>\",;\\t\"</code>, picking whichever of <code>\",\"</code>, <code>\";\"</code>, or <code>\"\\t\"</code> appears most often in that line (tie-break order: <code>\",\"</code>, <code>\";\"</code>, <code>\"\\t\"</code>; default <code>\",\"</code> if none appears). Parse with <code>csv.reader</code>.</li><li><strong>Cell cleaning:</strong> For every cell, normalize with <code>unicodedata.normalize(\"NFC\", cell)</code>, remove all characters in <code>INVISIBLE</code>, and collapse whitespace (including non-breaking space <code>\\u00a0</code>) using <code>\" \".join(... .split())</code>.</li><li><strong>Header discovery:</strong> Scan rows from the top. The header is the first row containing at least one case-insensitive match for every key in <code>COLUMN_ALIASES</code> (<code>\"code\"</code>, <code>\"day\"</code>, <code>\"amount\"</code>), taking the first matching column for each key. If no header row exists, raise <code>TableError(\"missing required header\")</code>.</li><li><strong>Row classification (every row after the header, using 1-based row numbers in the original CSV):</strong> Pad short rows with <code>\"\"</code> so column lookups never raise <code>IndexError</code>. Let <code>code</code> be the cleaned code uppercased, <code>day_raw</code> the cleaned date cell, and <code>amt_raw</code> the cleaned amount cell.<ul><li><strong>Skipped:</strong> If <code>day_raw</code> is empty AND <code>code</code> does not start with <code>\"ORD-\"</code> (e.g., blank lines or <code>Total</code> rows), increment <code>skipped</code> and continue.</li><li><strong>Bad</strong> (append <code>(row_number, reason, code)</code> for the FIRST failing check in this exact order):<br>1) <code>\"code\"</code>: <code>code</code> does not match <code>^ORD-[0-9]+$</code>.<br>2) <code>\"day\"</code>: <code>day_raw</code> is neither an Excel serial integer (ASCII digits with <code>40000 &lt; n &lt; 60000</code>, converted via <code>date(1899, 12, 30) + timedelta(days=n)</code>) nor a valid date in <code>\"%Y-%m-%d\"</code> or <code>\"%d/%m/%Y\"</code>.<br>3) <code>\"other_month\"</code>: <code>(parsed_day.year, parsed_day.month) != target_month</code>.<br>4) <code>\"amount\"</code>: Strip case-insensitive currency markers (<code>\"vnđ\"</code>, <code>\"vnd\"</code>, <code>\"đ\"</code>, <code>\"₫\"</code>) and outer spaces. Reject if empty or if both <code>\".\"</code> and <code>\",\"</code> appear. Replace <code>\",\"</code> with <code>\".\"</code> and split on <code>\".\"</code>; every group must be non-empty ASCII decimal digits, and if there are multiple groups, the first must have 1–3 digits and every following group must have exactly 3 digits. Convert to <code>int</code> and reject if <code>&lt; 1000</code>.<br>5) <code>\"duplicate\"</code>: <code>code</code> was already accepted into <code>good</code>.</li><li><strong>Good:</strong> Otherwise record <code>code</code> as seen and append <code>{\"code\": code, \"day\": parsed_day.isoformat(), \"amount\": parsed_amount}</code> to <code>good</code>.</li></ul></li><li><strong>Reconciliation:</strong> Assert that <code>len(good) + len(bad) + skipped</code> equals the number of rows after the header, and return <code>(good, bad, skipped)</code>.</li></ol><p>A currency marker is removed wherever it appears in the cell.</p>",
   "vi": "<p>Xây dựng hàm lõi <code>clean_table(text, target_month)</code> để làm sạch các bảng CSV chi nhánh bừa bộn, chỉ dùng thư viện chuẩn Python. <code>TableError</code>, <code>INVISIBLE</code> và <code>COLUMN_ALIASES</code> đã được cho sẵn ở đầu tệp.</p><p>Viết hàm <code>clean_table(text: str, target_month: tuple[int, int]) -&gt; tuple[list[dict[str, object]], list[tuple[int, str, str]], int]</code> theo đúng các quy tắc sau:</p><ol><li><strong>Đọc CSV:</strong> Bỏ dấu BOM UTF-8 (<code>\\ufeff</code>) ở đầu chuỗi nếu có. Tự nhận dấu phân cách từ dòng đầu tiên trong <code>text</code> có chứa ít nhất một ký tự trong <code>\",;\\t\"</code>, chọn ký tự xuất hiện nhiều nhất trong dòng đó (nếu hoà thì ưu tiên theo thứ tự <code>\",\"</code>, <code>\";\"</code>, <code>\"\\t\"</code>; mặc định <code>\",\"</code> nếu không có). Đọc bằng <code>csv.reader</code>.</li><li><strong>Làm sạch từng ô:</strong> Chuẩn hoá bằng <code>unicodedata.normalize(\"NFC\", cell)</code>, xoá mọi ký tự thuộc <code>INVISIBLE</code>, rồi gom khoảng trắng (kể cả dấu cách cứng <code>\\u00a0</code>) bằng <code>\" \".join(... .split())</code>.</li><li><strong>Tìm dòng tiêu đề:</strong> Quét các dòng từ trên xuống. Dòng tiêu đề là dòng đầu tiên có ít nhất một ô khớp (không phân biệt hoa thường) với từng khoá trong <code>COLUMN_ALIASES</code> (<code>\"code\"</code>, <code>\"day\"</code>, <code>\"amount\"</code>), lấy vị trí khớp đầu tiên của mỗi khoá. Không thấy thì ném <code>TableError(\"missing required header\")</code>.</li><li><strong>Phân loại mọi dòng sau tiêu đề (đánh số dòng từ 1 như trong Excel):</strong> Đệm thêm <code>\"\"</code> cho dòng ngắn để không bị <code>IndexError</code>. Gọi <code>code</code> là mã đã làm sạch viết HOA, <code>day_raw</code> là ô ngày đã làm sạch, <code>amt_raw</code> là ô tiền đã làm sạch.<ul><li><strong>Bỏ qua (<code>skipped</code>):</strong> Nếu <code>day_raw</code> rỗng VÀ <code>code</code> không bắt đầu bằng <code>\"ORD-\"</code> (dòng trống, dòng <code>Total</code>), tăng <code>skipped</code> rồi qua dòng tiếp.</li><li><strong>Hỏng (<code>bad</code>)</strong> (thêm <code>(row_number, reason, code)</code> theo lý do đầu tiên không đạt đúng thứ tự sau):<br>1) <code>\"code\"</code>: <code>code</code> không khớp <code>^ORD-[0-9]+$</code>.<br>2) <code>\"day\"</code>: <code>day_raw</code> không phải số ngày Excel (toàn chữ số ASCII với <code>40000 &lt; n &lt; 60000</code>, đổi bằng <code>date(1899, 12, 30) + timedelta(days=n)</code>) và cũng không khớp <code>\"%Y-%m-%d\"</code> hay <code>\"%d/%m/%Y\"</code>.<br>3) <code>\"other_month\"</code>: <code>(parsed_day.year, parsed_day.month) != target_month</code>.<br>4) <code>\"amount\"</code>: Bỏ đơn vị tiền không phân biệt hoa thường (<code>\"vnđ\"</code>, <code>\"vnd\"</code>, <code>\"đ\"</code>, <code>\"₫\"</code>) và khoảng trắng hai đầu. Loại nếu rỗng hoặc chứa đồng thời cả <code>\".\"</code> lẫn <code>\",\"</code>. Đổi <code>\",\"</code> thành <code>\".\"</code> rồi tách theo <code>\".\"</code>; mọi nhóm phải là chữ số ASCII khác rỗng, nếu có từ hai nhóm trở lên thì nhóm đầu dài 1–3 chữ số và mọi nhóm sau dài đúng 3 chữ số. Đổi sang <code>int</code> và loại nếu <code>&lt; 1000</code>.<br>5) <code>\"duplicate\"</code>: <code>code</code> đã được nhận vào <code>good</code> trước đó.</li><li><strong>Tốt (<code>good</code>):</strong> Đánh dấu đã thấy <code>code</code> và thêm <code>{\"code\": code, \"day\": parsed_day.isoformat(), \"amount\": parsed_amount}</code> vào <code>good</code>.</li></ul></li><li><strong>Đối chiếu số dòng:</strong> Dùng <code>assert</code> bảo đảm <code>len(good) + len(bad) + skipped</code> bằng đúng tổng số dòng sau dòng tiêu đề, rồi trả về <code>(good, bad, skipped)</code>.</li></ol><p>Đơn vị tiền đứng ở đâu trong ô cũng bị bỏ.</p>",
   "cho": "from datetime import date, datetime, timedelta\nimport csv\nimport io\nimport re\nimport unicodedata\n\nclass TableError(Exception):\n    \"\"\"Raised when a table has no valid header.\"\"\"\n\nINVISIBLE = \"\\u200b\\u200c\\u200d\\u2060\\ufeff\"\n\nCOLUMN_ALIASES = {\n    \"code\": {\"code\", \"order code\", \"mã đơn\"},\n    \"day\": {\"day\", \"date\", \"ngày\"},\n    \"amount\": {\"amount\", \"tiền\", \"số tiền\", \"tiền (vnđ)\"},\n}",
   "viet": "def clean_table(\n    text: str,\n    target_month: tuple[int, int],\n) -> tuple[list[dict[str, object]], list[tuple[int, str, str]], int]:\n    # write your solution here\n    pass",
   "chay": "NORTH = (\n    \"\\ufeffNORTH BRANCH 12/2026\\n\"\n    \"\\n\"\n    \"Order code;Nga\\u0300y;Tiền (VNĐ)\\n\"\n    \"ord-101\\u00a0;03/12/2026;1.250.000\\n\"\n    \"ORD-\\u200b102;46360;45.000 đ\\n\"\n    \"ORD-103;05/12/2026;135\\n\"\n    \"ORD-104;05/12/2026;12.5\\n\"\n    \"ORD-101;06/12/2026;20.000\\n\"\n    \"ORD-105;31/02/2026;30.000\\n\"\n    \";06/12/2026;90.000\\n\"\n    \"ORD-106\\n\"\n    \"\\n\"\n    \"Total;;1.295.000\\n\"\n)\n\nSOUTH = (\n    'Mã đơn,Ngày,Số tiền\\n'\n    'ORD-201,2026-12-08,\"1,000,000\"\\n'\n    'ORD-202,2026-11-30,75000\\n'\n    'ORD-203,2026-12-09,\"1,500.000\"\\n'\n    'BAD-9,2026-12-09,50000\\n'\n)\n\nfor label, payload in ((\"NORTH\", NORTH), (\"SOUTH\", SOUTH)):\n    good, bad, skipped = clean_table(payload, (2026, 12))\n    total = sum(int(r[\"amount\"]) for r in good)\n    print(f\"{label}: good={len(good)} bad={len(bad)} skipped={skipped} total={total}\")\n    for rec in good:\n        print(f\"  OK {rec['code']} {rec['day']} {rec['amount']}\")\n    for row_num, reason, code in bad:\n        print(f\"  BAD L{row_num} {reason} {code!r}\")\n\ntry:\n    clean_table(\"name,phone\\nLan,0912\\n\", (2026, 12))\nexcept TableError as exc:\n    print(f\"ERROR: {exc}\")",
   "giai": "def _clean_cell(value: str) -> str:\n    # normalize accents and strip invisible characters\n    value = unicodedata.normalize(\"NFC\", value)\n    value = \"\".join(ch for ch in value if ch not in INVISIBLE)\n    return \" \".join(value.split())\n\ndef _parse_day(text: str) -> date | None:\n    if text.isascii() and text.isdecimal() and 40_000 < int(text) < 60_000:\n        return date(1899, 12, 30) + timedelta(days=int(text))\n    for fmt in (\"%Y-%m-%d\", \"%d/%m/%Y\"):\n        try:\n            return datetime.strptime(text, fmt).date()\n        except ValueError:\n            continue\n    return None\n\ndef _parse_amount(text: str) -> int | None:\n    cleaned = text.lower()\n    for unit in (\"vnđ\", \"vnd\", \"đ\", \"₫\"):\n        cleaned = cleaned.replace(unit, \"\")\n    cleaned = cleaned.strip()\n    if not cleaned or (\".\" in cleaned and \",\" in cleaned):\n        return None\n    groups = cleaned.replace(\",\", \".\").split(\".\")\n    if not all(g.isascii() and g.isdecimal() for g in groups):\n        return None\n    if len(groups) > 1:\n        if len(groups[0]) > 3 or any(len(g) != 3 for g in groups[1:]):\n            return None\n    value = int(\"\".join(groups))\n    return value if value >= 1000 else None\n\ndef clean_table(\n    text: str,\n    target_month: tuple[int, int],\n) -> tuple[list[dict[str, object]], list[tuple[int, str, str]], int]:\n    raw = text.removeprefix(\"\\ufeff\")\n    sample = next((ln for ln in raw.splitlines() if any(d in ln for d in \",;\\t\")), \"\")\n    delimiter = max(\",;\\t\", key=sample.count)\n    rows = list(csv.reader(io.StringIO(raw), delimiter=delimiter))\n\n    header_idx = None\n    cols: dict[str, int] = {}\n    for idx, row in enumerate(rows):\n        cells = [_clean_cell(c).lower() for c in row]\n        found: dict[str, int] = {}\n        for key, aliases in COLUMN_ALIASES.items():\n            for pos, cell in enumerate(cells):\n                if cell in aliases and key not in found:\n                    found[key] = pos\n        if len(found) == len(COLUMN_ALIASES):\n            header_idx = idx\n            cols = found\n            break\n    if header_idx is None:\n        raise TableError(\"missing required header\")\n\n    good: list[dict[str, object]] = []\n    bad: list[tuple[int, str, str]] = []\n    skipped = 0\n    seen: set[str] = set()\n    need = max(cols.values()) + 1\n\n    for row_num, row in enumerate(rows[header_idx + 1:], start=header_idx + 2):\n        padded = row + [\"\"] * max(0, need - len(row))\n        code = _clean_cell(padded[cols[\"code\"]]).upper()\n        day_raw = _clean_cell(padded[cols[\"day\"]])\n        amt_raw = _clean_cell(padded[cols[\"amount\"]])\n\n        if not day_raw and not code.startswith(\"ORD-\"):\n            skipped += 1\n            continue\n        if not re.fullmatch(r\"ORD-[0-9]+\", code):\n            bad.append((row_num, \"code\", code))\n            continue\n        parsed_day = _parse_day(day_raw)\n        if parsed_day is None:\n            bad.append((row_num, \"day\", code))\n            continue\n        if (parsed_day.year, parsed_day.month) != target_month:\n            bad.append((row_num, \"other_month\", code))\n            continue\n        parsed_amount = _parse_amount(amt_raw)\n        if parsed_amount is None:\n            bad.append((row_num, \"amount\", code))\n            continue\n        if code in seen:\n            bad.append((row_num, \"duplicate\", code))\n            continue\n        seen.add(code)\n        good.append({\"code\": code, \"day\": parsed_day.isoformat(), \"amount\": parsed_amount})\n\n    assert len(good) + len(bad) + skipped == len(rows) - header_idx - 1\n    return good, bad, skipped",
   "rubric": [
    [
     "csv_header",
     "Detects BOM/delimiter via csv.reader, cleans Unicode/invisible chars, and locates headers dynamically (or raises TableError)",
     "Xử lý BOM/dấu phân cách bằng csv.reader, chuẩn hoá Unicode/ký tự ẩn và tìm dòng tiêu đề theo tên (hoặc ném TableError)",
     1
    ],
    [
     "dates_amounts",
     "Parses ISO, DD/MM/YYYY, and Excel serial dates plus strict VND amounts (rejecting ambiguous decimals and < 1000)",
     "Đọc đúng ngày ISO, DD/MM/YYYY, số ngày Excel và số tiền VND chặt chẽ (loại số lẻ mơ hồ và số < 1000)",
     1
    ],
    [
     "three_piles",
     "Separates good, bad (with exact reason priority and 1-based row numbers), and skipped without dropping missing-code orders",
     "Tách đúng ba nhóm tốt, hỏng (đúng thứ tự ưu tiên lý do và số dòng từ 1) và bỏ qua, không làm mất đơn thiếu mã",
     1
    ],
    [
     "reconcile",
     "Handles short rows, deduplicates codes, and checks row reconciliation with assert",
     "Xử lý dòng ngắn, chống trùng mã và kiểm khớp tổng số dòng bằng assert",
     1
    ]
   ],
   "sai": [
    [
     "no_unicode_clean",
     "    value = unicodedata.normalize(\"NFC\", value)\n    value = \"\".join(ch for ch in value if ch not in INVISIBLE)",
     "    value = value"
    ],
    [
     "naive_split",
     "    rows = list(csv.reader(io.StringIO(raw), delimiter=delimiter))",
     "    rows = [ln.split(delimiter) for ln in raw.splitlines()]"
    ],
    [
     "skip_missing_code",
     "        if not day_raw and not code.startswith(\"ORD-\"):",
     "        if not code or (not day_raw and not code.startswith(\"ORD-\")):"
    ],
    [
     "allow_small_amount",
     "    return value if value >= 1000 else None",
     "    return value"
    ],
    [
     "skip_month_check",
     "        if (parsed_day.year, parsed_day.month) != target_month:\n            bad.append((row_num, \"other_month\", code))\n            continue",
     "        pass"
    ]
   ],
   "dung": [
    [
     "startswith_code_check",
     "        if not re.fullmatch(r\"ORD-[0-9]+\", code):",
     "        if not (code.startswith(\"ORD-\") and code[4:].isascii() and code[4:].isdecimal()):"
    ],
    [
     "regex_amount_groups",
     "    if not all(g.isascii() and g.isdecimal() for g in groups):\n        return None\n    if len(groups) > 1:\n        if len(groups[0]) > 3 or any(len(g) != 3 for g in groups[1:]):\n            return None",
     "    if not re.fullmatch(r\"[0-9]+|[0-9]{1,3}(\\.[0-9]{3})+\", cleaned.replace(\",\", \".\")):\n        return None"
    ]
   ],
   "ket_qua": "NORTH: good=2 bad=6 skipped=2 total=1295000\n  OK ORD-101 2026-12-03 1250000\n  OK ORD-102 2026-12-04 45000\n  BAD L6 amount 'ORD-103'\n  BAD L7 amount 'ORD-104'\n  BAD L8 duplicate 'ORD-101'\n  BAD L9 day 'ORD-105'\n  BAD L10 code ''\n  BAD L11 day 'ORD-106'\nSOUTH: good=1 bad=3 skipped=0 total=1000000\n  OK ORD-201 2026-12-08 1000000\n  BAD L3 other_month 'ORD-202'\n  BAD L4 amount 'ORD-203'\n  BAD L5 code 'BAD-9'\nERROR: missing required header"
  },
  {
   "id": "PT2-B",
   "points": 4,
   "en": "<p>Build a resilient, rate-limited cursor-pagination fetcher <code>fetch_all_shipments(...)</code> using only the Python standard library. The helper types <code>PartnerError</code>, <code>HttpStatusError</code>, <code>Response</code>, and <code>FetchResult</code> are already defined at the top of the file.</p><p>Implement <code>fetch_all_shipments(get_page, *, per_second=10.0, max_attempts=4, max_wait=60.0, max_pages=100, clock, sleep) -&gt; FetchResult</code> with these exact rules:</p><ol><li><strong>Rate limiting (Pace) before every attempt:</strong> Let <code>gap = 1.0 / per_second</code>. Track the pace across the entire run so that EVERY call to <code>get_page(cursor)</code>—including retries—happens at least <code>gap</code> seconds after the previous call (according to <code>clock()</code>). When a call arrives early, call <code>sleep(remaining)</code> before invoking <code>get_page(cursor)</code>.</li><li><strong>Retry policy per page:</strong> Call <code>get_page(cursor)</code>.<ul><li>If <code>resp.status</code> is not <code>2xx</code>, treat it as <code>HttpStatusError(resp.status, resp.headers)</code>.</li><li>Retryable errors are <code>TimeoutError</code>, <code>ConnectionError</code>, and <code>HttpStatusError</code> with status in <code>{429, 500, 502, 503, 504}</code>. Any other HTTP status (such as <code>401</code>, <code>403</code>, <code>404</code>, <code>422</code>) must raise <code>HttpStatusError</code> immediately without retrying.</li><li>Compute retry delay for attempt <code>k</code> (starting at 1): if the error is an <code>HttpStatusError</code> with a case-insensitive <code>Retry-After</code> header whose stripped value is ASCII decimal digits, use <code>float(int(value))</code>; otherwise use <code>min(30.0, 0.5 * pow(2, k - 1))</code>.</li><li>Track total retry wait time <code>waited</code> for the current page. If <code>k == max_attempts</code> OR <code>waited + delay &gt; max_wait</code>, re-raise the error immediately without sleeping. Otherwise add <code>delay</code> to <code>waited</code>, call <code>sleep(delay)</code>, and try again.</li></ul></li><li><strong>Payload parsing:</strong> On <code>2xx</code>, parse <code>resp.body</code> with <code>json.loads()</code>. If parsing fails or the result is not a <code>dict</code>, raise <code>PartnerError</code> immediately (do not retry).</li><li><strong>Pagination &amp; safety guards:</strong> Start with <code>cursor = None</code> and <code>seen_cursors = {None}</code>. Before each page fetch, if <code>pages_read &gt;= max_pages</code>, raise <code>RuntimeError</code>. Each page dict has <code>\"items\"</code>, <code>\"next\"</code> (<code>str | None</code>), and <code>\"total\"</code> (<code>int</code>). After reading a page, if <code>next</code> is <code>None</code> stop; if <code>next</code> is already in <code>seen_cursors</code> raise <code>RuntimeError</code>; otherwise record it and continue.</li><li><strong>Deduplication, validation &amp; completeness:</strong><ul><li>Deduplicate across pages by non-empty string <code>code</code> (first occurrence wins, whether valid or invalid). Rows with a missing or empty <code>code</code> are never deduplicated and each goes to <code>bad</code> as <code>\"?\"</code>.</li><li>A row is valid iff it is a <code>dict</code>, <code>code</code> is a string matching <code>^PKG-[0-9]+$</code>, and <code>kg</code> is an <code>int</code> or <code>float</code> (never <code>bool</code>!), finite (<code>math.isfinite(kg)</code>), and <code>&gt; 0</code>. Store valid rows in <code>good[code] = float(kg)</code>; append invalid row codes (or <code>\"?\"</code>) to <code>bad</code>.</li><li>Track whether <code>total</code> changed between any two pages (<code>moved</code>). Set <code>complete = (not moved) and (len(good) + len(bad) == total)</code> and return <code>FetchResult</code>.</li></ul></li></ol><p><code>total</code> in the result comes from the last page.</p>",
   "vi": "<p>Xây dựng hàm tải phân trang theo con trỏ có giữ nhịp và thử lại <code>fetch_all_shipments(...)</code>, chỉ dùng thư viện chuẩn Python. Các lớp <code>PartnerError</code>, <code>HttpStatusError</code>, <code>Response</code> và <code>FetchResult</code> đã được cho sẵn ở đầu tệp.</p><p>Viết hàm <code>fetch_all_shipments(get_page, *, per_second=10.0, max_attempts=4, max_wait=60.0, max_pages=100, clock, sleep) -&gt; FetchResult</code> theo đúng các quy tắc sau:</p><ol><li><strong>Giữ nhịp (Pace) trước mọi lần thử:</strong> Đặt <code>gap = 1.0 / per_second</code>. Giữ nhịp xuyên suốt cả lượt chạy sao cho MỌI lời gọi <code>get_page(cursor)</code>—kể cả các lần thử lại—đều cách lần gọi trước ít nhất <code>gap</code> giây (theo <code>clock()</code>). Nếu chưa đủ thời gian thì gọi <code>sleep(remaining)</code> trước khi gọi <code>get_page(cursor)</code>.</li><li><strong>Chính sách thử lại cho từng trang:</strong> Gọi <code>get_page(cursor)</code>.<ul><li>Nếu <code>resp.status</code> không nằm trong nhóm <code>2xx</code> thì xử lý như <code>HttpStatusError(resp.status, resp.headers)</code>.</li><li>Lỗi được thử lại gồm <code>TimeoutError</code>, <code>ConnectionError</code> và <code>HttpStatusError</code> có mã trong <code>{429, 500, 502, 503, 504}</code>. Mọi mã HTTP khác (như <code>401</code>, <code>403</code>, <code>404</code>, <code>422</code>) phải ném <code>HttpStatusError</code> ngay lập tức, không thử lại.</li><li>Tính thời gian chờ ở lần thử thứ <code>k</code> (tính từ 1): nếu là <code>HttpStatusError</code> có header <code>Retry-After</code> (không phân biệt hoa thường) mà giá trị sau khi cắt khoảng trắng là chuỗi chữ số ASCII thì dùng <code>float(int(value))</code>; ngược lại dùng <code>min(30.0, 0.5 * pow(2, k - 1))</code>.</li><li>Cộng dồn tổng thời gian chờ thử lại <code>waited</code> của trang hiện tại. Nếu <code>k == max_attempts</code> HOẶC <code>waited + delay &gt; max_wait</code> thì ném lỗi ngay mà không ngủ. Ngược lại cộng <code>delay</code> vào <code>waited</code>, gọi <code>sleep(delay)</code> rồi thử lại.</li></ul></li><li><strong>Đọc JSON:</strong> Khi nhận <code>2xx</code>, phân tích <code>resp.body</code> bằng <code>json.loads()</code>. Nếu lỗi JSON hoặc kết quả không phải <code>dict</code> thì ném <code>PartnerError</code> ngay (không thử lại).</li><li><strong>Phân trang và chặn vòng lặp:</strong> Bắt đầu với <code>cursor = None</code> và <code>seen_cursors = {None}</code>. Trước khi tải trang, nếu <code>pages_read &gt;= max_pages</code> thì ném <code>RuntimeError</code>. Mỗi trang có <code>\"items\"</code>, <code>\"next\"</code> (<code>str | None</code>) và <code>\"total\"</code> (<code>int</code>). Xử lý xong trang: nếu <code>next</code> là <code>None</code> thì dừng; nếu <code>next</code> đã nằm trong <code>seen_cursors</code> thì ném <code>RuntimeError</code>; ngược lại lưu lại rồi tải tiếp.</li><li><strong>Khử trùng, kiểm dữ liệu và kiểm đủ:</strong><ul><li>Khử trùng qua các trang theo <code>code</code> dạng chuỗi khác rỗng (lần gặp đầu thắng, dù hợp lệ hay hỏng). Dòng thiếu hoặc rỗng <code>code</code> không khử trùng và mỗi dòng ghi <code>\"?\"</code> vào <code>bad</code>.</li><li>Một dòng hợp lệ khi là <code>dict</code>, <code>code</code> là chuỗi khớp <code>^PKG-[0-9]+$</code>, còn <code>kg</code> là <code>int</code> hoặc <code>float</code> (tuyệt đối không nhận <code>bool</code>!), hữu hạn (<code>math.isfinite(kg)</code>) và <code>&gt; 0</code>. Lưu dòng hợp lệ vào <code>good[code] = float(kg)</code>; thêm mã dòng hỏng (hoặc <code>\"?\"</code>) vào <code>bad</code>.</li><li>Theo dõi xem <code>total</code> có thay đổi giữa hai trang nào không (<code>moved</code>). Đặt <code>complete = (not moved) and (len(good) + len(bad) == total)</code> rồi trả về <code>FetchResult</code>.</li></ul></li></ol><p><code>total</code> trong kết quả lấy từ trang cuối.</p>",
   "cho": "from collections.abc import Callable\nfrom dataclasses import dataclass, field\nimport json\nimport math\nimport re\n\nclass PartnerError(Exception):\n    \"\"\"Raised when a 2xx response is not a valid JSON object.\"\"\"\n\nclass HttpStatusError(Exception):\n    def __init__(self, status: int, headers: dict[str, str] | None = None) -> None:\n        super().__init__(f\"HTTP {status}\")\n        self.status = status\n        self.headers = headers or {}\n\n@dataclass(frozen=True)\nclass Response:\n    status: int\n    body: str\n    headers: dict[str, str] = field(default_factory=dict)\n\n@dataclass\nclass FetchResult:\n    good: dict[str, float] = field(default_factory=dict)\n    bad: list[str] = field(default_factory=list)\n    total: int = 0\n    complete: bool = False",
   "viet": "def fetch_all_shipments(\n    get_page: Callable[[str | None], Response],\n    *,\n    per_second: float = 10.0,\n    max_attempts: int = 4,\n    max_wait: float = 60.0,\n    max_pages: int = 100,\n    clock: Callable[[], float],\n    sleep: Callable[[float], None],\n) -> FetchResult:\n    # write your solution here\n    pass",
   "chay": "def make_env():\n    state = {\"now\": 0.0, \"call_times\": [], \"sleeps\": []}\n    def clock():\n        return state[\"now\"]\n    def sleep(dt):\n        state[\"sleeps\"].append(round(dt, 4))\n        state[\"now\"] += dt\n    return state, clock, sleep\n\ndef page_resp(items, nxt=None, total=None):\n    if total is None:\n        total = len(items)\n    return Response(200, json.dumps({\"items\": items, \"next\": nxt, \"total\": total}))\n\ndef run_case(label, handler, **kwargs):\n    state, clock, sleep = make_env()\n    per_sec = kwargs.get(\"per_second\", 10.0)\n    gap = 1.0 / per_sec\n    def wrapped(cursor):\n        state[\"call_times\"].append(state[\"now\"])\n        return handler(cursor, len(state[\"call_times\"]))\n    try:\n        res = fetch_all_shipments(wrapped, clock=clock, sleep=sleep, **kwargs)\n        gaps = [b - a for a, b in zip(state[\"call_times\"], state[\"call_times\"][1:])]\n        pace_ok = all(g >= gap - 1e-9 for g in gaps)\n        print(\n            f\"{label}: good={res.good} bad={res.bad} total={res.total} \"\n            f\"complete={res.complete} calls={len(state['call_times'])} pace_ok={pace_ok}\"\n        )\n    except Exception as exc:\n        print(f\"{label}: ERR {type(exc).__name__} calls={len(state['call_times'])} slept={round(sum(state['sleeps']), 2)}\")\n\n# 1. Overlapping pages, retries (500 + Timeout + 429 Retry-After), bad rows (bool, inf, missing code)\ndef flaky_pages(cursor, call_no):\n    if call_no == 1:\n        return Response(500, \"oops\")\n    if call_no == 2:\n        raise TimeoutError(\"slow\")\n    if cursor is None:\n        return page_resp(\n            [\n                {\"code\": \"PKG-1\", \"kg\": 2},\n                {\"code\": \"PKG-2\", \"kg\": True},\n                {\"code\": \"PKG-3\", \"kg\": float(\"inf\")},\n                {\"code\": \"\", \"kg\": 1.5},\n            ],\n            nxt=\"p2\",\n            total=6,\n        )\n    if call_no == 4:\n        return Response(429, \"{}\", {\"retry-after\": \"2\"})\n    return page_resp(\n        [\n            {\"code\": \"PKG-1\", \"kg\": 99},\n            {\"code\": \"PKG-2\", \"kg\": 5.0},\n            {\"code\": \"PKG-4\", \"kg\": 3.5},\n            {\"code\": None, \"kg\": 2.0},\n        ],\n        nxt=None,\n        total=6,\n    )\n\nrun_case(\"FLAKY\", flaky_pages, per_second=1.0)\n\n# 2. 401 must fail immediately without retry\nrun_case(\"AUTH\", lambda c, n: Response(401, \"{}\"))\n\n# 3. Retry-After exceeding max_wait must stop immediately without sleeping\nrun_case(\"LONG_WAIT\", lambda c, n: Response(503, \"{}\", {\"Retry-After\": \"3600\"}), max_wait=60.0)\n\n# 4. 200 HTML must raise PartnerError without retry\nrun_case(\"HTML_200\", lambda c, n: Response(200, \"<h1>Moving</h1>\"))\n\n# 5. Total drift across pages must set complete=False\ndef drift_pages(cursor, call_no):\n    if cursor is None:\n        return page_resp([{\"code\": \"PKG-1\", \"kg\": 1.0}, {\"code\": \"PKG-2\", \"kg\": 2.0}], nxt=\"p2\", total=4)\n    return page_resp([{\"code\": \"PKG-3\", \"kg\": 3.0}], nxt=None, total=3)\n\nrun_case(\"DRIFT\", drift_pages)\n\n# 6. Cursor cycle must raise RuntimeError right when cursor repeats\ndef cycle_pages(cursor, call_no):\n    if cursor is None:\n        return page_resp([{\"code\": \"PKG-1\", \"kg\": 1.0}], nxt=\"p2\", total=2)\n    return page_resp([{\"code\": \"PKG-2\", \"kg\": 2.0}], nxt=\"p2\", total=2)\n\nrun_case(\"CYCLE\", cycle_pages, max_pages=10)\n\n# 7. Max pages exceeded must raise RuntimeError\nrun_case(\"MAX_PAGES\", lambda c, n: page_resp([{\"code\": f\"PKG-{n}\", \"kg\": 1.0}], nxt=f\"p{n}\", total=99), max_pages=3)",
   "giai": "RETRYABLE_STATUSES = {429, 500, 502, 503, 504}\nCODE_RE = re.compile(r\"^PKG-[0-9]+$\")\n\ndef _retry_after_seconds(headers: dict[str, str]) -> float | None:\n    for key, val in headers.items():\n        if key.lower() == \"retry-after\":\n            text = val.strip()\n            if text.isascii() and text.isdecimal():\n                return float(int(text))\n            return None\n    return None\n\ndef _valid_kg(val: object) -> float | None:\n    if isinstance(val, bool) or not isinstance(val, (int, float)):\n        return None\n    if not math.isfinite(val) or val <= 0:\n        return None\n    return float(val)\n\ndef fetch_all_shipments(\n    get_page: Callable[[str | None], Response],\n    *,\n    per_second: float = 10.0,\n    max_attempts: int = 4,\n    max_wait: float = 60.0,\n    max_pages: int = 100,\n    clock: Callable[[], float],\n    sleep: Callable[[float], None],\n) -> FetchResult:\n    gap = 1.0 / per_second\n    next_at = clock()\n\n    def pace_wait() -> None:\n        nonlocal next_at\n        now = clock()\n        if now < next_at:\n            sleep(next_at - now)\n        next_at = max(now, next_at) + gap\n\n    def request_page(cursor: str | None) -> dict[str, object]:\n        waited = 0.0\n        for attempt in range(1, max_attempts + 1):\n            pace_wait()\n            try:\n                resp = get_page(cursor)\n                if not (200 <= resp.status < 300):\n                    raise HttpStatusError(resp.status, resp.headers)\n            except (HttpStatusError, TimeoutError, ConnectionError) as exc:\n                retryable = (\n                    not isinstance(exc, HttpStatusError)\n                    or exc.status in RETRYABLE_STATUSES\n                )\n                if not retryable or attempt == max_attempts:\n                    raise\n                delay = (\n                    _retry_after_seconds(exc.headers)\n                    if isinstance(exc, HttpStatusError)\n                    else None\n                )\n                if delay is None:\n                    delay = min(30.0, 0.5 * (2 ** (attempt - 1)))\n                if waited + delay > max_wait:\n                    raise\n                waited += delay\n                sleep(delay)\n                continue\n            try:\n                data = json.loads(resp.body)\n            except ValueError as exc:\n                raise PartnerError(\"invalid JSON payload\") from exc\n            if not isinstance(data, dict):\n                raise PartnerError(\"JSON payload must be an object\")\n            return data\n        raise RuntimeError(\"unreachable\")\n\n    good: dict[str, float] = {}\n    bad: list[str] = []\n    seen_codes: set[str] = set()\n    seen_cursors: set[str | None] = {None}\n    cursor: str | None = None\n    total = 0\n    moved = False\n    pages_read = 0\n\n    while True:\n        if pages_read >= max_pages:\n            raise RuntimeError(f\"exceeded {max_pages} pages\")\n        page = request_page(cursor)\n        pages_read += 1\n\n        page_total = int(page[\"total\"])\n        if pages_read > 1 and page_total != total:\n            moved = True\n        total = page_total\n\n        for item in page[\"items\"]:\n            raw_code = item.get(\"code\") if isinstance(item, dict) else None\n            if isinstance(raw_code, str) and raw_code:\n                if raw_code in seen_codes:\n                    continue\n                seen_codes.add(raw_code)\n            kg = _valid_kg(item.get(\"kg\")) if isinstance(item, dict) else None\n            if isinstance(raw_code, str) and CODE_RE.fullmatch(raw_code) and kg is not None:\n                good[raw_code] = kg\n            else:\n                bad.append(raw_code if isinstance(raw_code, str) and raw_code else \"?\")\n\n        next_cursor = page[\"next\"]\n        if next_cursor is None:\n            break\n        if next_cursor in seen_cursors:\n            raise RuntimeError(f\"cursor cycle: {next_cursor!r}\")\n        seen_cursors.add(next_cursor)\n        cursor = next_cursor\n\n    complete = (not moved) and (len(good) + len(bad) == total)\n    return FetchResult(good=good, bad=bad, total=total, complete=complete)",
   "rubric": [
    [
     "pace_retry",
     "Enforces per_second pacing before every attempt including retries, and retries only transient errors up to max_attempts",
     "Giữ nhịp per_second trước mọi lần thử kể cả khi thử lại, và chỉ thử lại lỗi tạm thời tối đa max_attempts lần",
     1
    ],
    [
     "wait_and_json",
     "Respects Retry-After and max_wait without oversleeping, fails fast on 4xx, and raises PartnerError on non-JSON 2xx",
     "Tôn trọng Retry-After và max_wait không ngủ lố, dừng ngay với lỗi 4xx và ném PartnerError khi 2xx không phải JSON",
     1
    ],
    [
     "pagination_guards",
     "Paginates via cursor with cycle detection and max_pages guard, deduplicating overlapping rows by non-empty code",
     "Phân trang theo cursor có phát hiện vòng lặp và chặn max_pages, khử trùng các dòng lặp lại theo mã khác rỗng",
     1
    ],
    [
     "validation_complete",
     "Validates PKG codes and finite positive numeric kg (rejecting bool/inf/nan) and computes complete using total drift check",
     "Kiểm mã PKG và cân nặng số dương hữu hạn (loại bool/inf/nan) và tính complete có kiểm lệch total giữa các trang",
     1
    ]
   ],
   "sai": [
    [
     "retry_401",
     "                retryable = (\n                    not isinstance(exc, HttpStatusError)\n                    or exc.status in RETRYABLE_STATUSES\n                )",
     "                retryable = True"
    ],
    [
     "ignore_max_wait",
     "                if waited + delay > max_wait:\n                    raise",
     "                pass"
    ],
    [
     "pace_outside_retry",
     "        waited = 0.0\n        for attempt in range(1, max_attempts + 1):\n            pace_wait()",
     "        waited = 0.0\n        pace_wait()\n        for attempt in range(1, max_attempts + 1):"
    ],
    [
     "accept_bool_and_inf",
     "    if isinstance(val, bool) or not isinstance(val, (int, float)):\n        return None\n    if not math.isfinite(val) or val <= 0:\n        return None",
     "    if not isinstance(val, (int, float)) or val <= 0:\n        return None"
    ],
    [
     "ignore_total_drift",
     "        if pages_read > 1 and page_total != total:\n            moved = True",
     "        pass"
    ],
    [
     "no_cycle_guard",
     "        if next_cursor in seen_cursors:\n            raise RuntimeError(f\"cursor cycle: {next_cursor!r}\")",
     "        pass"
    ]
   ],
   "dung": [
    [
     "last_at_pacing",
     "    gap = 1.0 / per_second\n    next_at = clock()\n\n    def pace_wait() -> None:\n        nonlocal next_at\n        now = clock()\n        if now < next_at:\n            sleep(next_at - now)\n        next_at = max(now, next_at) + gap",
     "    gap = 1.0 / per_second\n    last_at: float | None = None\n\n    def pace_wait() -> None:\n        nonlocal last_at\n        now = clock()\n        if last_at is not None and now - last_at < gap:\n            sleep(gap - (now - last_at))\n        last_at = clock()"
    ],
    [
     "exact_type_kg",
     "    if isinstance(val, bool) or not isinstance(val, (int, float)):",
     "    if type(val) not in (int, float):"
    ]
   ],
   "ket_qua": "FLAKY: good={'PKG-1': 2.0, 'PKG-4': 3.5} bad=['PKG-2', 'PKG-3', '?', '?'] total=6 complete=True calls=5 pace_ok=True\nAUTH: ERR HttpStatusError calls=1 slept=0\nLONG_WAIT: ERR HttpStatusError calls=1 slept=0\nHTML_200: ERR PartnerError calls=1 slept=0\nDRIFT: good={'PKG-1': 1.0, 'PKG-2': 2.0, 'PKG-3': 3.0} bad=[] total=3 complete=False calls=2 pace_ok=True\nCYCLE: ERR RuntimeError calls=2 slept=0.1\nMAX_PAGES: ERR RuntimeError calls=3 slept=0.2"
  }
 ]
});
