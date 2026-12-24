/**
 * Bài mở đầu khoá Python for Backend & AI — soạn 21/12/2026 theo luật mở đầu 6 ý (xem ../mo-dau.mjs).
 * Phủ đề cương khung: Guido 1991 + triết lý dễ đọc · vì sao PyTorch/FastAPI/pandas chọn Python · Python 2 vs 3 ·
 * câu hỏi phỏng vấn | script 500 dòng · xử lý tay vs script · lộ trình nền tảng → tooling → HTTP/async → dữ liệu.
 * Chỉ dùng sự kiện kiểm được ở nguồn chính thống; không có số đo nào tự đặt ra.
 */
export default {
  'py-0-8-bat-dau-tai-day': {
    description: 'Python là gì bằng hình ảnh đời thường, Guido van Rossum và năm 1991, triết lý "đọc được như văn xuôi", vì sao PyTorch/FastAPI/pandas đều chọn Python, Python 2 khác 3 thế nào, và các câu hỏi phỏng vấn hay gặp.',
    en: {
      lead: 'Welcome. Whether you have never written a line of code or you already know Java or JavaScript, this lesson is the map before the journey. No installing yet: in fifteen minutes you will know what Python is, where it came from, why almost every AI library speaks it, and why only Python 3 matters today.',
      picture: { body: '<p>Think of a <strong>recipe written in plain language</strong>: "take two eggs, beat them, add sugar until sweet". Anyone can follow it, and anyone can fix it when a step is wrong. Now think of the same recipe written as a dense technical form full of codes and abbreviations — correct, but tiring to read and easy to get wrong when you change it.</p><p>Python is the plain-language recipe of programming. Its rules push you to write code that reads almost like English sentences, with indentation showing the structure. Code is read far more often than it is written, so a language that is easy to read is a language that is easy to keep alive.</p>' },
      oneLine: 'Python is a general-purpose, readable programming language with a huge standard library and ecosystem; it is the default language of data science and AI, and a strong choice for backend APIs and automation.',
      what: '<p><strong>Guido van Rossum</strong> started Python as a hobby project at CWI in the Netherlands at the end of 1989 and published the first version (0.9.0) in <strong>February 1991</strong>. The name comes from the comedy show <em>Monty Python’s Flying Circus</em>, not the snake. Its philosophy is written down in <strong>PEP 20, "The Zen of Python"</strong>: "Beautiful is better than ugly", "Readability counts", "There should be one — and preferably only one — obvious way to do it". Indentation is part of the syntax, so badly structured code looks badly structured.</p><p><strong>Python 2 vs 3.</strong> Python 3.0 (December 2008) fixed old design mistakes and deliberately broke compatibility: <code>print</code> became a function, text became Unicode by default, and <code>3 / 2</code> became <code>1.5</code> instead of <code>1</code>. The migration took over a decade; Python 2 reached end of life on <strong>1 January 2020</strong>. Today you only learn Python 3 — the examples of this course were run with 3.15, and 3.13 or newer is fine. After Guido stepped down as "BDFL" in 2018, the language has been steered since 2019 by an elected Steering Council.</p><p><strong>Why the AI world chose it.</strong> Python is easy to write, and it can call fast code written in C, C++ or CUDA underneath. So researchers write short, readable Python while the heavy maths runs at native speed. <strong>NumPy</strong> gave Python fast arrays, <strong>pandas</strong> (Wes McKinney, 2008) gave it tables, and later <strong>TensorFlow</strong> (Google, 2015) and <strong>PyTorch</strong> (Meta, 2016) made it the front door to deep learning. On the web side, <strong>Django</strong> (2005), <strong>Flask</strong> (2010) and <strong>FastAPI</strong> (2018) made it a serious backend language. Once the libraries were in Python, the people came; once the people came, more libraries followed.</p>',
      neighbors: [
        { k: 'JavaScript / Node.js', v: 'Owns the browser and is strong on the backend. Python owns data and AI; for APIs both are fine. Many teams use Node.js for the web app and Python for the AI service behind it.' },
        { k: 'Java / C#', v: 'Statically typed, compiled, very strong for large enterprise systems. Python is quicker to write and read; type hints plus tools (pyright) recover much of the safety.' },
        { k: 'C / C++ / Rust', v: 'Much faster and closer to the hardware. Python libraries like NumPy and PyTorch are written in these underneath — Python is the steering wheel, they are the engine.' },
        { k: 'R / MATLAB', v: 'Built for statistics and numerical work. Python covers the same ground with pandas/NumPy and can also ship the result as a web service.' },
      ],
      realWorld: [
        { name: 'PyTorch', v: 'The deep-learning framework behind a large share of modern AI research is used mainly through its Python API.', src: 'https://pytorch.org/' },
        { name: 'Dropbox', v: 'One of the largest Python codebases in industry; its engineering blog describes migrating the desktop client from Python 2 to Python 3.', src: 'https://dropbox.tech/application/how-we-rolled-out-one-of-the-largest-python-3-migrations-ever' },
        { name: 'pandas', v: 'The standard library for reading, cleaning and reshaping tabular data in Python — Chapter 10 of this course.', src: 'https://pandas.pydata.org/' },
        { name: 'FastAPI', v: 'A modern Python web framework for APIs, used for AI backends; it is the next course after this one.', src: 'https://fastapi.tiangolo.com/' },
        { name: 'This website', v: 'cuongthai.com’s main backend is Node.js, but its FastAPI, RAG, AI Agents, Machine Learning and Deep Learning courses are all taught in Python — this course is the shared foundation for them.' },
      ],
      outcomes: [
        'Write clean, idiomatic Python 3 that follows PEP 8, using lists, dicts, sets, tuples and comprehensions fluently.',
        'Design classes and dataclasses, handle errors with try/except and manage resources with context managers.',
        'Set up projects with uv/venv, add type hints, and let ruff and pyright catch mistakes before you run the code.',
        'Write tests with pytest, call REST APIs with httpx, and use asyncio without causing cascading timeouts.',
        'Read and transform data with NumPy and pandas, then combine everything in a small async data tool.',
      ],
      terms: [
        { k: 'Interpreter (CPython)', v: 'The program that runs Python code; CPython is the official one, written in C.' },
        { k: 'PEP', v: 'Python Enhancement Proposal — the documents that define the language and its conventions (PEP 8 = style, PEP 20 = Zen).' },
        { k: 'Package / pip / uv', v: 'Reusable code published on PyPI; pip and uv install it into your project.' },
        { k: 'Virtual environment', v: 'An isolated folder of packages per project, so projects do not break each other.' },
        { k: 'GIL', v: 'Global Interpreter Lock in CPython: only one thread runs Python bytecode at a time (since 3.13 there is a separate build without it, officially supported from 3.14).' },
      ],
      summary: [
        'Python (Guido van Rossum, 1991) is designed to be read easily; "Readability counts" is part of its official philosophy.',
        'Only Python 3 matters now; Python 2 ended on 1 January 2020.',
        'AI chose Python because it is easy to write while NumPy/PyTorch run the heavy work in C/C++/CUDA underneath.',
        'Typical interview questions: list vs tuple, mutable default arguments, <code>is</code> vs <code>==</code>, shallow vs deep copy, generators, the GIL.',
      ],
      next: '"Start here" part 2 — why a 500-line script becomes unfixable, and the learning path of this course.',
    },
    vi: {
      lead: 'Chào bạn. Dù bạn chưa từng viết dòng code nào hay đã biết Java, JavaScript, bài này là tấm bản đồ trước chuyến đi. Chưa cài gì cả: trong mười lăm phút bạn sẽ biết Python là gì, từ đâu ra, vì sao gần như mọi thư viện AI đều dùng nó, và vì sao hôm nay chỉ còn Python 3 là đáng học.',
      picture: { body: '<p>Hãy nghĩ tới một <strong>công thức nấu ăn viết bằng lời thường</strong>: "đập hai quả trứng, đánh tan, thêm đường tới khi vừa ngọt". Ai cũng làm theo được, và ai cũng sửa được khi có bước sai. Giờ hình dung cùng công thức đó viết thành một biểu mẫu kỹ thuật dày đặc ký hiệu và chữ viết tắt — vẫn đúng, nhưng đọc mệt và dễ sai khi phải sửa.</p><p>Python là công thức viết bằng lời thường của lập trình. Luật của nó đẩy bạn viết code đọc gần như câu tiếng Anh, và dùng thụt lề để thể hiện cấu trúc. Code được đọc nhiều hơn được viết rất nhiều lần, nên một ngôn ngữ dễ đọc là ngôn ngữ dễ giữ cho phần mềm sống lâu.</p>' },
      oneLine: 'Python là ngôn ngữ lập trình đa dụng, dễ đọc, có thư viện chuẩn và hệ sinh thái khổng lồ; nó là ngôn ngữ mặc định của khoa học dữ liệu và AI, và là lựa chọn tốt cho backend API lẫn tự động hoá.',
      what: '<p><strong>Guido van Rossum</strong> bắt đầu Python như một dự án sở thích ở viện CWI (Hà Lan) cuối năm 1989 và công bố bản đầu tiên (0.9.0) vào <strong>tháng 2/1991</strong>. Cái tên lấy từ chương trình hài <em>Monty Python’s Flying Circus</em>, không phải con trăn. Triết lý của nó được viết thành <strong>PEP 20, "The Zen of Python"</strong>: "Đẹp hơn xấu", "Dễ đọc là quan trọng" (Readability counts), "Nên có một — và tốt nhất chỉ một — cách hiển nhiên để làm một việc". Thụt lề là một phần cú pháp, nên code có cấu trúc lộn xộn nhìn vào là thấy ngay.</p><p><strong>Python 2 và 3.</strong> Python 3.0 (tháng 12/2008) sửa các lỗi thiết kế cũ và cố ý phá tương thích: <code>print</code> thành hàm, chuỗi mặc định là Unicode, và <code>3 / 2</code> cho <code>1.5</code> thay vì <code>1</code>. Cuộc chuyển đổi kéo dài hơn mười năm; Python 2 chính thức hết hỗ trợ ngày <strong>1/1/2020</strong>. Hôm nay bạn chỉ học Python 3 — ví dụ trong khoá này chạy bằng 3.15, máy bạn có 3.13 trở lên là được. Sau khi Guido rời vai trò "BDFL" năm 2018, từ 2019 ngôn ngữ được điều hành bởi một Hội đồng (Steering Council) do cộng đồng bầu.</p><p><strong>Vì sao thế giới AI chọn nó.</strong> Python dễ viết, và gọi được code chạy nhanh viết bằng C, C++ hay CUDA ở bên dưới. Nhà nghiên cứu viết vài dòng Python dễ đọc, còn phần toán nặng chạy ở tốc độ gốc. <strong>NumPy</strong> cho Python mảng số nhanh, <strong>pandas</strong> (Wes McKinney, 2008) cho nó bảng dữ liệu, rồi <strong>TensorFlow</strong> (Google, 2015) và <strong>PyTorch</strong> (Meta, 2016) biến nó thành cửa chính vào deep learning. Về phía web, <strong>Django</strong> (2005), <strong>Flask</strong> (2010) và <strong>FastAPI</strong> (2018) đưa nó thành ngôn ngữ backend nghiêm túc. Thư viện có trước thì người dùng tới; người dùng tới thì thư viện càng nhiều thêm.</p>',
      neighbors: [
        { k: 'JavaScript / Node.js', v: 'Làm chủ trình duyệt và mạnh ở backend. Python làm chủ dữ liệu và AI; làm API thì cả hai đều ổn. Nhiều đội dùng Node.js cho web app và Python cho service AI phía sau.' },
        { k: 'Java / C#', v: 'Kiểu tĩnh, biên dịch, rất mạnh cho hệ thống doanh nghiệp lớn. Python viết và đọc nhanh hơn; type hint cộng công cụ (pyright) lấy lại được phần lớn độ an toàn.' },
        { k: 'C / C++ / Rust', v: 'Nhanh hơn nhiều và gần phần cứng. Bên dưới NumPy, PyTorch chính là các ngôn ngữ này — Python là vô lăng, chúng là động cơ.' },
        { k: 'R / MATLAB', v: 'Sinh ra cho thống kê và tính toán số. Python phủ cùng mảng đó bằng pandas/NumPy và còn đóng gói được kết quả thành web service.' },
      ],
      realWorld: [
        { name: 'PyTorch', v: 'Framework deep learning đứng sau phần lớn nghiên cứu AI hiện đại, được dùng chủ yếu qua API Python.', src: 'https://pytorch.org/' },
        { name: 'Dropbox', v: 'Một trong những kho code Python lớn nhất trong ngành; blog kỹ thuật của họ kể chuyện chuyển ứng dụng desktop từ Python 2 sang Python 3.', src: 'https://dropbox.tech/application/how-we-rolled-out-one-of-the-largest-python-3-migrations-ever' },
        { name: 'pandas', v: 'Thư viện chuẩn để đọc, làm sạch và biến đổi dữ liệu dạng bảng trong Python — Chương 10 của khoá này.', src: 'https://pandas.pydata.org/' },
        { name: 'FastAPI', v: 'Framework web Python hiện đại để làm API, hay dùng cho backend AI; là khoá học ngay sau khoá này.', src: 'https://fastapi.tiangolo.com/' },
        { name: 'Chính trang web này', v: 'Backend chính của cuongthai.com là Node.js, nhưng các khoá FastAPI, RAG, AI Agents, Machine Learning và Deep Learning trên trang đều dạy bằng Python — khoá này là nền chung cho tất cả.' },
      ],
      outcomes: [
        'Viết Python 3 sạch, đúng quy ước PEP 8, dùng list, dict, set, tuple và comprehension thành thạo.',
        'Thiết kế class và dataclass, xử lý lỗi bằng try/except và quản lý tài nguyên bằng context manager.',
        'Dựng dự án bằng uv/venv, gõ type hint, để ruff và pyright bắt lỗi trước khi chạy.',
        'Viết test với pytest, gọi REST API bằng httpx, và dùng asyncio mà không gây timeout dây chuyền.',
        'Đọc và biến đổi dữ liệu bằng NumPy và pandas, rồi ráp tất cả thành một công cụ dữ liệu bất đồng bộ nhỏ.',
      ],
      terms: [
        { k: 'Interpreter (CPython)', v: 'Chương trình chạy code Python; CPython là bản chính thức, viết bằng C.' },
        { k: 'PEP', v: 'Python Enhancement Proposal — tài liệu định nghĩa ngôn ngữ và quy ước (PEP 8 = phong cách, PEP 20 = Zen).' },
        { k: 'Package / pip / uv', v: 'Code dùng lại được, công bố trên PyPI; pip và uv cài nó vào dự án.' },
        { k: 'Môi trường ảo (venv)', v: 'Thư mục package riêng cho từng dự án, để các dự án không làm hỏng nhau.' },
        { k: 'GIL', v: 'Global Interpreter Lock của CPython: mỗi lúc chỉ một luồng chạy bytecode Python (từ 3.13 có bản dựng riêng không còn GIL, được hỗ trợ chính thức từ 3.14).' },
      ],
      summary: [
        'Python (Guido van Rossum, 1991) được thiết kế để dễ đọc; "Readability counts" nằm ngay trong triết lý chính thức.',
        'Giờ chỉ còn Python 3; Python 2 đã dừng hỗ trợ từ 1/1/2020.',
        'AI chọn Python vì nó dễ viết, còn NumPy/PyTorch chạy phần nặng bằng C/C++/CUDA bên dưới.',
        'Câu phỏng vấn hay gặp: list khác tuple, tham số mặc định kiểu mutable, <code>is</code> khác <code>==</code>, copy nông và copy sâu, generator, GIL.',
      ],
      next: '"Bắt đầu tại đây" phần 2 — vì sao script 500 dòng thành thứ không ai sửa nổi, và lộ trình học khoá này.',
    },
  },
  'py-0-9-bat-dau-khi-khong-co': {
    description: 'Script một file 500 dòng khó sửa vì sao, tình huống xử lý dữ liệu bằng tay so với bằng script, khi nào không nên chọn Python, cần nền gì, đi làm việc gì, và lộ trình nền tảng → tooling → HTTP/async → dữ liệu.',
    en: {
      lead: 'Part 1 showed what Python is. This part shows what goes wrong when you write Python without structure — and the path this course takes so you do not end up there, without giving up halfway.',
      withoutIt: [
        { title: 'The 500-line script nobody dares to touch.', body: 'It starts as twenty lines that "just work". Months later it is one file of 500 lines: global variables changed from five places, copy-pasted blocks that differ by one character, no functions, no tests. Fixing one bug creates two. The cure is not a smarter person — it is structure: functions with one job (Chapter 2), modules and packages, data classes (Chapter 4) and tests (Chapter 7).' },
        { title: 'Doing data work by hand.', body: 'A real scene in every office: each week someone downloads a CSV, filters it in Excel, copies columns into another sheet and emails a report. It takes an afternoon, and one wrong paste silently breaks the numbers. A Python script does the same steps in seconds, the same way every time, and can be re-run when the boss asks "what about last month?". That is why companies hire people who can automate.' },
        { title: '"It works on my machine."', body: 'Without a virtual environment, every project shares one global set of packages. Upgrading a library for project A breaks project B, and a teammate cannot reproduce your setup. Chapter 6 fixes this with uv, a lock file and tools that catch errors before running.' },
        { title: 'One slow API call freezes everything.', body: 'A script that calls fifty URLs one after another waits fifty times. Without timeouts, one hanging server stops the whole job. Chapters 8–9 teach httpx with timeouts and asyncio to run many calls concurrently — safely.' },
      ],
      whenNot: '<p>Python is not always the right tool. For code in the <strong>browser</strong>, use JavaScript/TypeScript. For <strong>mobile apps</strong>, use Kotlin, Swift or React Native. For tight loops where every microsecond counts (game engines, databases, drivers), C/C++/Rust win — although in data work you usually solve speed by letting NumPy/pandas do the loop for you. And for a large enterprise backend your team may already run on Java or C#; that is a team decision, not a language contest. Learn Python because data, AI and automation need it — not because it must do everything.</p>',
      prereq: [
        { href: '/courses/linux-bash', title: 'Linux & Bash', why: 'Optional but helpful: running scripts, paths and the terminal you will use every lesson.' },
        { href: '/courses/git', title: 'Git & GitHub', why: 'Optional: keep every exercise in a repository so you can see your own progress.' },
      ],
      jobs: '<p>Python opens several doors: <strong>backend developer</strong> (FastAPI/Django services), <strong>data analyst / data engineer</strong> (pandas, SQL, pipelines), <strong>ML / AI engineer</strong> (PyTorch, RAG, agents), <strong>QA automation</strong> (pytest), <strong>DevOps</strong> (automation scripts) and <strong>forward deployed engineer</strong> (sits with the customer and builds what solves their problem, often exactly the kind of tool you build in Chapter 12). In Vietnamese job posts for AI and data roles, Python is almost always listed first. Interviews usually start with the basics from Part 1, then ask you to solve a small data or string problem live — exactly what Chapters 1–3 train.</p>',
      roadmap: true,
      studyPlan: [
        'Foundations first (Chapters 1–5): types, functions, data structures, classes, errors. Do not skip them even if you know another language — Python idioms differ.',
        'Then tooling (Chapters 6–7): uv, type hints, ruff, pyright, pytest. From here on, every exercise has tests.',
        'Then the outside world (Chapters 8–9): HTTP APIs with httpx, then asyncio.',
        'Then data (Chapter 10): NumPy and pandas; a tool that combines it all (Chapter 11); and the final project, automating a real office job (Chapter 12).',
        'Type every example yourself, run it, then change one thing and predict the result before running again. Stuck for more than 30 minutes? Read the error message line by line — Python errors are unusually clear.',
      ],
      related: [
        { href: '/courses/fastapi', title: 'FastAPI', why: 'After: turn your Python into a production API with validation, auth and streaming.' },
        { href: '/courses/machine-learning', title: 'Machine Learning Fundamentals', why: 'After: scikit-learn and the ML workflow, built on the pandas from Chapter 10.' },
        { href: '/courses/statistics-data-science', title: 'Statistics & Data Science', why: 'After: from drawing charts to drawing conclusions you can defend.' },
        { href: '/courses/rag-vector-search', title: 'RAG, Embeddings & Vector Search', why: 'After: build AI that answers from your own documents.' },
        { href: '/courses/ai-agents', title: 'AI Agents & LLM Evaluation', why: 'After: LLMs that call tools — written in async Python.' },
        { href: '/courses/testing', title: 'Testing', why: 'Alongside: the testing mindset across languages, next to Chapter 7.' },
      ],
      projects: [
        'A CLI that reads a folder of CSV files, cleans them and writes one weekly report (replacing the manual Excel routine).',
        'An async price/weather tracker that calls several public APIs concurrently, with timeouts, retries and tests.',
        'A personal expense analyzer: import bank CSV exports, categorize with rules, chart monthly spending with pandas.',
        'A grade calculator for a class: read scores, compute averages and rankings, export a clean spreadsheet.',
        'A small package published to a private index: typed, linted, tested, with a command-line entry point.',
      ],
      summary: [
        'Unstructured scripts become unfixable; functions, modules, classes and tests are what keep Python maintainable.',
        'Automating manual data work is one of the most direct ways Python pays off at work.',
        'Use Python for data, AI, backend and automation — not for the browser, mobile UI or hard real-time code.',
        'Path: foundations → tooling → HTTP/async → data → capstone; FastAPI, ML and the AI courses come after.',
      ],
      next: 'Lesson 0.1 — installing Python and choosing an editor.',
    },
    vi: {
      lead: 'Phần 1 cho biết Python là gì. Phần này cho thấy chuyện gì xảy ra khi viết Python không có cấu trúc — và con đường khoá này đi để bạn không rơi vào đó, cũng không bỏ cuộc giữa chừng.',
      withoutIt: [
        { title: 'Script 500 dòng không ai dám đụng.', body: 'Nó bắt đầu là hai mươi dòng "chạy được là được". Vài tháng sau thành một file 500 dòng: biến toàn cục bị sửa ở năm chỗ, các khối code chép đi chép lại chỉ khác nhau một ký tự, không có hàm, không có test. Sửa một lỗi đẻ ra hai lỗi. Thuốc chữa không phải là người giỏi hơn — mà là cấu trúc: hàm làm đúng một việc (Chương 2), module và package, dataclass (Chương 4) và test (Chương 7).' },
        { title: 'Xử lý dữ liệu bằng tay.', body: 'Cảnh có thật ở mọi văn phòng: mỗi tuần một người tải file CSV, lọc trong Excel, chép cột sang sheet khác rồi gửi email báo cáo. Mất cả buổi chiều, và một lần dán nhầm là số liệu sai mà không ai hay. Một script Python làm đúng các bước đó trong vài giây, lần nào cũng như nhau, và chạy lại được ngay khi sếp hỏi "thế tháng trước thì sao?". Đó là lý do công ty cần người biết tự động hoá.' },
        { title: '"Máy em chạy được mà."', body: 'Không có môi trường ảo thì mọi dự án dùng chung một bộ package toàn cục. Nâng thư viện cho dự án A làm hỏng dự án B, và đồng đội không dựng lại được môi trường của bạn. Chương 6 giải quyết bằng uv, file khoá phiên bản và công cụ bắt lỗi trước khi chạy.' },
        { title: 'Một lời gọi API chậm làm đứng cả chương trình.', body: 'Script gọi năm mươi URL lần lượt thì phải chờ năm mươi lần. Không đặt timeout thì một server treo là cả việc dừng theo. Chương 8–9 dạy httpx có timeout và asyncio để chạy nhiều lời gọi cùng lúc — một cách an toàn.' },
      ],
      whenNot: '<p>Python không phải lúc nào cũng là công cụ đúng. Code chạy trong <strong>trình duyệt</strong> thì dùng JavaScript/TypeScript. <strong>Ứng dụng di động</strong> thì Kotlin, Swift hoặc React Native. Những vòng lặp mà từng micro giây đều quý (game engine, CSDL, driver) thì C/C++/Rust thắng — dù trong việc dữ liệu, bạn thường giải chuyện tốc độ bằng cách để NumPy/pandas chạy vòng lặp thay mình. Còn backend doanh nghiệp lớn thì đội của bạn có thể đã chạy Java hay C#; đó là quyết định của đội, không phải cuộc thi ngôn ngữ. Hãy học Python vì dữ liệu, AI và tự động hoá cần nó — không phải vì nó phải làm được mọi thứ.</p>',
      prereq: [
        { href: '/courses/linux-bash', title: 'Linux & Bash', why: 'Không bắt buộc nhưng có ích: chạy script, đường dẫn và terminal bạn sẽ dùng ở mọi bài.' },
        { href: '/courses/git', title: 'Git & GitHub', why: 'Không bắt buộc: lưu mọi bài tập vào một repository để tự thấy mình tiến bộ.' },
      ],
      jobs: '<p>Python mở nhiều cửa: <strong>lập trình viên backend</strong> (service FastAPI/Django), <strong>data analyst / data engineer</strong> (pandas, SQL, pipeline), <strong>kỹ sư ML / AI</strong> (PyTorch, RAG, agent), <strong>QA automation</strong> (pytest), <strong>DevOps</strong> (script tự động hoá) và <strong>forward deployed engineer</strong> (ngồi cùng khách hàng rồi dựng thứ giải quyết đúng vấn đề của họ, nhiều khi chính là loại công cụ bạn làm ở Chương 12). Trong tin tuyển dụng ở Việt Nam cho vị trí AI và dữ liệu, Python gần như luôn đứng đầu danh sách. Phỏng vấn thường mở bằng các câu nền ở Phần 1, rồi cho bạn giải tại chỗ một bài nhỏ về chuỗi hoặc dữ liệu — đúng thứ Chương 1–3 luyện.</p>',
      roadmap: true,
      studyPlan: [
        'Nền tảng trước (Chương 1–5): kiểu dữ liệu, hàm, cấu trúc dữ liệu, class, lỗi. Đừng bỏ qua dù đã biết ngôn ngữ khác — cách viết "kiểu Python" khác hẳn.',
        'Rồi tới công cụ (Chương 6–7): uv, type hint, ruff, pyright, pytest. Từ đây mọi bài tập đều có test.',
        'Rồi ra thế giới bên ngoài (Chương 8–9): gọi HTTP API bằng httpx, rồi asyncio.',
        'Rồi tới dữ liệu (Chương 10): NumPy và pandas; một công cụ ráp mọi thứ lại (Chương 11); và dự án cuối: tự động hoá một việc văn phòng thật (Chương 12).',
        'Tự gõ mọi ví dụ, chạy, rồi đổi một chỗ và đoán kết quả trước khi chạy lại. Kẹt quá 30 phút? Đọc thông báo lỗi từng dòng — lỗi của Python rõ ràng hơn hẳn nhiều ngôn ngữ khác.',
      ],
      related: [
        { href: '/courses/fastapi', title: 'FastAPI', why: 'Học sau: biến code Python thành API production có validate, xác thực và streaming.' },
        { href: '/courses/machine-learning', title: 'Machine Learning Fundamentals', why: 'Học sau: scikit-learn và quy trình ML, dựng trên pandas của Chương 10.' },
        { href: '/courses/statistics-data-science', title: 'Statistics & Data Science', why: 'Học sau: từ vẽ được biểu đồ tới đưa ra kết luận có căn cứ.' },
        { href: '/courses/rag-vector-search', title: 'RAG, Embeddings & Vector Search', why: 'Học sau: dựng AI trả lời từ chính tài liệu của bạn.' },
        { href: '/courses/ai-agents', title: 'AI Agents & LLM Evaluation', why: 'Học sau: LLM gọi được công cụ — viết bằng Python bất đồng bộ.' },
        { href: '/courses/testing', title: 'Testing', why: 'Học kèm: tư duy kiểm thử chung cho mọi ngôn ngữ, đi cùng Chương 7.' },
      ],
      projects: [
        'Một CLI đọc cả thư mục CSV, làm sạch và xuất một báo cáo tuần (thay cho quy trình Excel làm tay).',
        'Công cụ theo dõi giá/thời tiết bất đồng bộ gọi nhiều API công khai cùng lúc, có timeout, thử lại và test.',
        'Phân tích chi tiêu cá nhân: nhập file CSV sao kê ngân hàng, phân loại theo luật, vẽ chi tiêu theo tháng bằng pandas.',
        'Bảng tính điểm cho một lớp: đọc điểm, tính trung bình và xếp hạng, xuất bảng tính gọn gàng.',
        'Một package nhỏ: có type hint, qua ruff, có test, có lệnh chạy từ dòng lệnh.',
      ],
      summary: [
        'Script không cấu trúc sẽ thành thứ không sửa nổi; hàm, module, class và test là thứ giữ Python dễ bảo trì.',
        'Tự động hoá việc dữ liệu làm tay là một trong những cách Python trả công trực tiếp nhất khi đi làm.',
        'Dùng Python cho dữ liệu, AI, backend và tự động hoá — không phải cho trình duyệt, giao diện di động hay code thời gian thực khắt khe.',
        'Lộ trình: nền tảng → công cụ → HTTP/async → dữ liệu → dự án cuối khoá; FastAPI, ML và các khoá AI học sau.',
      ],
      next: 'Bài 0.1 — cài đặt Python và chọn trình soạn thảo.',
    },
  },
};
