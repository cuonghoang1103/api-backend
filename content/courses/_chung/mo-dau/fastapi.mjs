/**
 * Bài mở đầu khoá FastAPI — soạn 21/12/2026 theo luật mở đầu 6 ý (xem ../mo-dau.mjs).
 * Phủ đề cương khung: Sebastián Ramírez 2018, Starlette + Pydantic · ASGI vs WSGI · docs OpenAPI tự sinh · phỏng vấn |
 * request sai kiểu làm sập tầng dưới · lộ trình routing → data → auth → AI streaming → deploy · đối chiếu Node.js/Express.
 * Chỉ dùng sự kiện kiểm được ở nguồn chính thống; không có số đo nào tự đặt ra.
 */
export default {
  'fa-0-8-bat-dau-tai-day': {
    description: 'FastAPI là gì bằng hình ảnh quầy nhận hồ sơ, Sebastián Ramírez và năm 2018, Starlette + Pydantic, ASGI khác WSGI (Flask/Django cổ điển) ra sao, docs OpenAPI tự sinh, vì sao backend AI hay chọn nó, và câu hỏi phỏng vấn hay gặp.',
    en: {
      lead: 'Welcome. You know Python; now you want other programs — a web page, a mobile app, an AI chat window — to talk to your Python code over HTTP. This lesson explains, without code yet, what FastAPI is, where it came from, what "ASGI" means, and why so many AI backends are built on it.',
      picture: { body: '<p>Picture the <strong>document desk at a government office</strong>. A good clerk checks every form the moment you hand it in: "your birth date is missing, the ID number has letters in it" — and gives it back immediately. A bad clerk takes everything, and three days later the office upstairs discovers the form is wrong, after the work has already started.</p><p>FastAPI is the good clerk. You describe in Python type hints what a request must look like — "<code>age</code> is an integer, <code>email</code> is an email" — and FastAPI checks every request against that before your code runs, returns a clear error if it does not match, and even writes the public notice board (the API documentation) for you from the same description.</p>' },
      oneLine: 'FastAPI is a Python web framework for building APIs, where type hints declare the shape of requests and responses; it validates data automatically, generates OpenAPI documentation, and runs asynchronously on ASGI.',
      what: '<p><strong>Sebastián Ramírez</strong> (known online as tiangolo) released FastAPI in <strong>December 2018</strong>. He did not write everything from scratch: FastAPI stands on <strong>Starlette</strong>, a lightweight ASGI toolkit for the web part, and <strong>Pydantic</strong>, a library that validates data using type hints. Pydantic v2 (2023) moved its core to Rust, which made validation much faster — this course uses v2.</p><p><strong>WSGI vs ASGI.</strong> Classic Python web frameworks such as Flask (2010) and Django (2005) were built on <strong>WSGI</strong> (PEP 333, 2003; updated as PEP 3333 in 2010): one request occupies one worker (or one of its threads) until it finishes. That is fine when requests are short. <strong>ASGI</strong> (Asynchronous Server Gateway Interface), which came out of the Django Channels project, lets one process handle many requests that are <em>waiting</em> — for the database, for another API, for an LLM to produce the next word — using <code>async</code>/<code>await</code>. It also supports WebSockets and streaming. An AI chat endpoint that streams an answer for twenty seconds is exactly the case where ASGI matters. (Django has since added async support too; the difference is how the framework was designed from the start.)</p><p><strong>Documentation for free.</strong> Because FastAPI knows every route, parameter and model, it generates an <strong>OpenAPI</strong> description and serves interactive docs at <code>/docs</code> (Swagger UI) and <code>/redoc</code>. Frontend developers can try your API in the browser without asking you.</p>',
      neighbors: [
        { k: 'Flask', v: 'Minimal and very popular, WSGI-based (async added later). Validation and docs need extra libraries. FastAPI gives both built-in from type hints.' },
        { k: 'Django + DRF', v: 'A full "batteries included" framework: ORM, admin, auth, templates. Great for large web apps; FastAPI is lighter and focused on APIs.' },
        { k: 'Node.js + Express', v: 'Same role in JavaScript. Express does not validate by itself — you add zod or joi. FastAPI validates from the types you already wrote.' },
        { k: 'Spring Boot / NestJS', v: 'Heavier, strongly structured frameworks with dependency injection. FastAPI also has DI (<code>Depends</code>), in a much smaller form.' },
      ],
      realWorld: [
        { name: 'Netflix Dispatch', v: 'Netflix’s open-source incident-management tool was built with a FastAPI backend. (Archived on GitHub, last change September 2025; still worth reading.)', src: 'https://github.com/Netflix/dispatch' },
        { name: 'vLLM', v: 'The popular open-source LLM serving engine exposes an OpenAI-compatible HTTP server written with FastAPI.', src: 'https://github.com/vllm-project/vllm' },
        { name: 'Microsoft, Uber', v: 'The FastAPI homepage quotes engineers from Microsoft and Uber (Ludwig) describing how they use it.', src: 'https://fastapi.tiangolo.com/' },
        { name: 'This website', v: 'cuongthai.com’s backend is Node.js + Express with validation added by hand. In this course you will put that style next to FastAPI’s, so you see two ways of solving the same problem.' },
      ],
      outcomes: [
        'Design clear routes with path, query and body parameters that are validated automatically.',
        'Use Pydantic v2 for input and output models, and <code>Depends</code> to share DB sessions, auth and pagination.',
        'Connect PostgreSQL through SQLModel/SQLAlchemy 2.1, with Alembic migrations.',
        'Build JWT authentication with OAuth2PasswordBearer, background tasks, and Server-Sent Events streaming for AI responses.',
        'Write async tests with pytest and package the app with Docker and Uvicorn for deployment.',
      ],
      terms: [
        { k: 'ASGI / WSGI', v: 'The two standard interfaces between a Python web app and the server: asynchronous vs one-request-per-worker.' },
        { k: 'Uvicorn', v: 'The ASGI server that actually listens on a port and runs your FastAPI app.' },
        { k: 'Pydantic model', v: 'A class whose type hints define what valid data looks like; invalid data raises a clear error.' },
        { k: 'OpenAPI', v: 'A standard, machine-readable description of an API; FastAPI generates it and shows it at <code>/docs</code>.' },
        { k: 'Dependency injection', v: 'Declaring what a route needs (DB session, current user) and letting the framework provide it.' },
      ],
      summary: [
        'FastAPI (Sebastián Ramírez, 2018) = Starlette for the web + Pydantic for data + type hints as the single source of truth.',
        'ASGI handles many waiting requests and streaming well — the shape of AI backends; WSGI is the older one-request-per-worker model.',
        'Interview favourites: WSGI vs ASGI, when <code>async def</code> helps and when it hurts (blocking calls), what <code>Depends</code> does, how validation errors become HTTP 422.',
      ],
      next: '"Start here" part 2 — what happens when an API does not validate its input, and how to study this course.',
    },
    vi: {
      lead: 'Chào bạn. Bạn đã biết Python; giờ bạn muốn các chương trình khác — một trang web, một ứng dụng điện thoại, một khung chat AI — nói chuyện với code Python của mình qua HTTP. Bài này giải thích, chưa cần code, FastAPI là gì, từ đâu ra, "ASGI" nghĩa là gì, và vì sao nhiều backend AI dựng trên nó.',
      picture: { body: '<p>Hãy hình dung <strong>quầy nhận hồ sơ ở một cơ quan</strong>. Cán bộ giỏi kiểm từng tờ khai ngay lúc bạn nộp: "thiếu ngày sinh, số CCCD có chữ cái" — và trả lại liền. Cán bộ kém nhận hết, ba ngày sau phòng trên lầu mới phát hiện tờ khai sai, khi việc đã làm dở.</p><p>FastAPI là cán bộ giỏi đó. Bạn mô tả bằng type hint của Python một request phải trông thế nào — "<code>age</code> là số nguyên, <code>email</code> là email" — và FastAPI kiểm mọi request theo mô tả đó trước khi code của bạn chạy, trả lỗi rõ ràng nếu không khớp, và còn tự viết luôn bảng thông báo công khai (tài liệu API) từ chính mô tả ấy.</p>' },
      oneLine: 'FastAPI là framework web Python để làm API, trong đó type hint khai báo hình dạng request và response; nó tự validate dữ liệu, tự sinh tài liệu OpenAPI, và chạy bất đồng bộ trên ASGI.',
      what: '<p><strong>Sebastián Ramírez</strong> (tên trên mạng là tiangolo) công bố FastAPI vào <strong>tháng 12/2018</strong>. Anh không viết mọi thứ từ đầu: FastAPI đứng trên <strong>Starlette</strong>, bộ công cụ ASGI gọn nhẹ lo phần web, và <strong>Pydantic</strong>, thư viện validate dữ liệu bằng type hint. Pydantic v2 (2023) chuyển phần lõi sang Rust nên validate nhanh hơn hẳn — khoá này dùng v2.</p><p><strong>WSGI và ASGI.</strong> Các framework web Python cổ điển như Flask (2010) và Django (2005) dựng trên <strong>WSGI</strong> (PEP 333 năm 2003, cập nhật thành PEP 3333 năm 2010): một request chiếm một worker (hoặc một luồng của nó) cho tới khi xong. Request ngắn thì ổn. <strong>ASGI</strong> (Asynchronous Server Gateway Interface), ra đời từ dự án Django Channels, cho một tiến trình phục vụ nhiều request đang <em>chờ</em> — chờ database, chờ API khác, chờ LLM sinh chữ tiếp theo — bằng <code>async</code>/<code>await</code>. Nó còn hỗ trợ WebSocket và streaming. Một endpoint chat AI trả lời dần trong hai mươi giây chính là trường hợp ASGI phát huy. (Django sau này cũng thêm async; khác biệt nằm ở chỗ framework được thiết kế từ đầu theo kiểu nào.)</p><p><strong>Tài liệu miễn phí.</strong> Vì FastAPI biết mọi route, tham số và model, nó sinh bản mô tả <strong>OpenAPI</strong> và phục vụ tài liệu tương tác ở <code>/docs</code> (Swagger UI) và <code>/redoc</code>. Lập trình viên frontend thử API ngay trên trình duyệt mà không cần hỏi bạn.</p>',
      neighbors: [
        { k: 'Flask', v: 'Tối giản và rất phổ biến, dựng trên WSGI (async thêm sau). Validate và tài liệu phải cài thêm thư viện. FastAPI có sẵn cả hai từ type hint.' },
        { k: 'Django + DRF', v: 'Framework "đủ đồ chơi": ORM, trang admin, xác thực, template. Rất hợp web app lớn; FastAPI nhẹ hơn và tập trung vào API.' },
        { k: 'Node.js + Express', v: 'Cùng vai trò nhưng bằng JavaScript. Express không tự validate — bạn phải thêm zod hay joi. FastAPI validate từ chính kiểu dữ liệu bạn đã viết.' },
        { k: 'Spring Boot / NestJS', v: 'Framework nặng hơn, cấu trúc chặt, có dependency injection. FastAPI cũng có DI (<code>Depends</code>) nhưng gọn hơn nhiều.' },
      ],
      realWorld: [
        { name: 'Netflix Dispatch', v: 'Công cụ quản lý sự cố mã nguồn mở của Netflix có backend viết bằng FastAPI. (Kho đã đóng băng, lần sửa cuối tháng 9/2025; đọc mã thì vẫn đáng.)', src: 'https://github.com/Netflix/dispatch' },
        { name: 'vLLM', v: 'Engine phục vụ LLM mã nguồn mở rất phổ biến; server HTTP tương thích OpenAI của nó viết bằng FastAPI.', src: 'https://github.com/vllm-project/vllm' },
        { name: 'Microsoft, Uber', v: 'Trang chủ FastAPI trích lời kỹ sư Microsoft và Uber (Ludwig) kể họ dùng nó thế nào.', src: 'https://fastapi.tiangolo.com/' },
        { name: 'Chính trang web này', v: 'Backend của cuongthai.com là Node.js + Express, phần validate thêm bằng tay. Trong khoá, bạn sẽ đặt kiểu đó cạnh kiểu của FastAPI để thấy hai cách giải cùng một bài toán.' },
      ],
      outcomes: [
        'Thiết kế route rõ ràng với tham số path, query và body được validate tự động.',
        'Dùng Pydantic v2 cho model vào lẫn ra, và <code>Depends</code> để chia sẻ DB session, xác thực, phân trang.',
        'Nối PostgreSQL qua SQLModel/SQLAlchemy 2.1, quản lý migration bằng Alembic.',
        'Dựng xác thực JWT với OAuth2PasswordBearer, tác vụ nền, và streaming Server-Sent Events cho phản hồi AI.',
        'Viết test async bằng pytest và đóng gói bằng Docker + Uvicorn để deploy.',
      ],
      terms: [
        { k: 'ASGI / WSGI', v: 'Hai chuẩn giao tiếp giữa web app Python và server: bất đồng bộ, so với một request mỗi worker.' },
        { k: 'Uvicorn', v: 'Server ASGI thật sự lắng nghe cổng và chạy app FastAPI của bạn.' },
        { k: 'Pydantic model', v: 'Class mà type hint định nghĩa dữ liệu hợp lệ trông ra sao; dữ liệu sai sẽ ném lỗi rõ ràng.' },
        { k: 'OpenAPI', v: 'Chuẩn mô tả API mà máy đọc được; FastAPI tự sinh và hiển thị ở <code>/docs</code>.' },
        { k: 'Dependency injection', v: 'Khai báo route cần gì (DB session, người dùng hiện tại) và để framework cung cấp.' },
      ],
      summary: [
        'FastAPI (Sebastián Ramírez, 2018) = Starlette lo web + Pydantic lo dữ liệu + type hint là nguồn sự thật duy nhất.',
        'ASGI phục vụ tốt nhiều request đang chờ và streaming — đúng dạng backend AI; WSGI là mô hình cũ một request mỗi worker.',
        'Câu phỏng vấn hay gặp: WSGI khác ASGI, khi nào <code>async def</code> giúp ích và khi nào gây hại (lời gọi chặn), <code>Depends</code> làm gì, lỗi validate thành HTTP 422 thế nào.',
      ],
      next: '"Bắt đầu tại đây" phần 2 — chuyện gì xảy ra khi API không validate dữ liệu, và cách học khoá này.',
    },
  },
  'fa-0-9-bat-dau-khi-khong-co': {
    description: 'Tình huống request sai kiểu làm sập service ở tầng dưới, khi nào không cần FastAPI, cần nền gì, đi làm việc gì, lộ trình routing → data → auth → AI streaming → deploy, và đối chiếu nhanh với Node.js/Express.',
    en: {
      lead: 'Part 1 explained what FastAPI is. This part starts with the bug it is designed to prevent, then gives you the prerequisites, the jobs, the course map, and a side-by-side with Node.js/Express if you already know it.',
      withoutIt: [
        { title: 'A wrong type that travels deep.', body: 'A mobile app sends <code>{"quantity": "two"}</code> instead of <code>2</code>. Without validation, the API passes it along; the price calculation multiplies a string, the database rejects the insert, or worse, a background worker crashes and retries forever. The real error appears three layers away from its cause, in a log nobody reads. With a Pydantic model, the request is rejected at the door with HTTP 422 and a message saying exactly which field is wrong.' },
        { title: 'Docs that lie.', body: 'Hand-written API docs drift: the code changes, the wiki does not. Frontend developers code against the wiki and break. When the docs are generated from the same models that validate requests, the shapes cannot drift. (The errors that you raise yourself still have to be declared; Lesson 1.5.)' },
        { title: 'One slow call blocks everyone.', body: 'A synchronous endpoint waiting thirty seconds for an LLM holds one of a limited number of threads the whole time (40 by default); when they are used up, every other request that needs a thread waits. Async endpoints and streaming (Chapter 7) keep the server responsive — as long as you do not call blocking code inside <code>async def</code>, a classic mistake covered in the course.' },
      ],
      whenNot: '<p>FastAPI is not the answer to everything. If you need a full website with server-rendered pages, an admin panel and an ORM out of the box, <strong>Django</strong> is often faster to ship. If your team’s backend is already Node.js, Java or C#, adding a Python service just for CRUD adds a second stack to maintain. FastAPI shines for <strong>API-first services</strong>, especially ones that sit next to Python libraries — ML models, RAG pipelines, data tools — where Python is required anyway.</p>',
      prereq: [
        { href: '/courses/python', title: 'Python for Backend & AI', why: 'Functions, classes, type hints and async/await basics — FastAPI is built entirely on them.' },
        { href: '/courses/postgresql', title: 'PostgreSQL', why: 'Basic SQL for Chapter 4 (SQLModel/SQLAlchemy and Alembic).' },
        { href: '/courses/docker', title: 'Docker', why: 'Only from Lesson 10.2 on, for packing and deploying. Until then you need Python and nothing else.' },
        { href: '/courses/api-design', title: 'API & System Design', why: 'Optional: what a good REST endpoint and status code look like.' },
      ],
      jobs: '<p>FastAPI is common in job posts for <strong>Python backend developer</strong>, <strong>AI/LLM application engineer</strong> and <strong>ML engineer</strong> roles, where a model or a RAG pipeline must be served as an API. Interviews ask the questions from Part 1, then usually a small task: "build an endpoint that validates this payload and returns paginated results", plus questions about auth (JWT), testing and how you deploy.</p><p><strong>If you already know Node.js/Express:</strong> a route decorator <code>@app.get("/items/{id}")</code> is <code>app.get("/items/:id", …)</code>; a Pydantic model replaces your zod schema; <code>Depends</code> replaces middleware that attaches <code>req.user</code>; Uvicorn plays the role of the Node process. The concepts transfer — the course points out each match as it goes.</p>',
      roadmap: true,
      studyPlan: [
        'Follow the order routing → data → auth → AI streaming → deploy: Chapters 1–3 (routes, Pydantic, Depends), 4 (database), 5 (auth), 6–7 (background tasks, streaming), 8–10 (errors, tests, Docker).',
        'Keep <code>/docs</code> open while you code: after every change, try the endpoint there and read the generated schema.',
        'Write the test for each endpoint in the same session you write the endpoint (Chapter 9 formalizes this, but start early).',
        'Grow one API through the whole course — the capstone is a streaming AI API, so every chapter adds a real piece to it.',
      ],
      related: [
        { href: '/courses/nodejs', title: 'Node.js', why: 'Alongside: the same backend concepts in JavaScript, useful for comparison.' },
        { href: '/courses/authentication', title: 'Authentication', why: 'Alongside: JWT, OAuth2 and sessions in depth, behind Chapter 5.' },
        { href: '/courses/rag-vector-search', title: 'RAG, Embeddings & Vector Search', why: 'After: put a retrieval pipeline behind your FastAPI endpoints.' },
        { href: '/courses/llm-apps', title: 'Building AI Apps with LLMs', why: 'After: building full applications around LLM APIs.' },
        { href: '/courses/background-jobs', title: 'Queues & Background Jobs', why: 'After: real job queues when FastAPI background tasks are not enough.' },
      ],
      projects: [
        'A streaming "ask the docs" API: upload text, ask questions, stream the LLM answer over SSE (the capstone shape).',
        'A course-enrolment API with JWT login, roles (student/teacher), pagination and full pytest coverage.',
        'An image-tagging service: upload a file, process it in a background task, poll or stream the status.',
        'A URL shortener with rate limiting, click statistics in PostgreSQL and Docker deployment.',
        'A Python microservice that serves a scikit-learn model next to an existing Node.js backend.',
      ],
      summary: [
        'Validating at the door (HTTP 422) stops bad data before it crashes something three layers deeper.',
        'Choose FastAPI for API-first services, especially next to Python AI/ML code; Django for full websites with admin.',
        'Learn Python and basic SQL first; Docker can wait until Chapter 10; the course goes routing → data → auth → AI streaming → deploy.',
      ],
      next: 'Lesson 0.1 — installing FastAPI and running your first server.',
    },
    vi: {
      lead: 'Phần 1 giải thích FastAPI là gì. Phần này mở bằng đúng loại lỗi mà nó sinh ra để chặn, rồi đưa bạn kiến thức cần trước, công việc, bản đồ khoá, và đặt cạnh Node.js/Express nếu bạn đã biết.',
      withoutIt: [
        { title: 'Một giá trị sai kiểu đi sâu vào trong.', body: 'Ứng dụng điện thoại gửi <code>{"quantity": "two"}</code> thay vì <code>2</code>. Không validate thì API cứ thế chuyển tiếp; phép tính giá nhân một chuỗi, database từ chối câu insert, hoặc tệ hơn, một worker chạy nền sập rồi thử lại mãi. Lỗi thật hiện ra cách nguyên nhân ba tầng, trong một file log không ai đọc. Có Pydantic model thì request bị chặn ngay ở cửa với HTTP 422 và thông báo chỉ đúng trường nào sai.' },
        { title: 'Tài liệu nói dối.', body: 'Tài liệu API viết tay sẽ lệch dần: code đổi, wiki không đổi. Lập trình viên frontend code theo wiki rồi hỏng. Khi tài liệu sinh ra từ chính các model dùng để validate request, phần dạng dữ liệu không thể lệch. (Những lỗi bạn tự ném thì vẫn phải tự khai; Bài 1.5.)' },
        { title: 'Một lời gọi chậm chặn tất cả.', body: 'Endpoint đồng bộ chờ LLM ba mươi giây sẽ giữ một luồng suốt thời gian đó, mà số luồng thì có hạn (mặc định 40); hết luồng là request nào khác cần luồng đều phải chờ. Endpoint async và streaming (Chương 7) giữ server luôn phản hồi — miễn là bạn không gọi code chặn bên trong <code>async def</code>, một lỗi kinh điển mà khoá có bài riêng.' },
      ],
      whenNot: '<p>FastAPI không phải lời giải cho mọi thứ. Nếu bạn cần cả một website có trang render phía server, trang quản trị và ORM sẵn có, <strong>Django</strong> thường ra sản phẩm nhanh hơn. Nếu backend của đội đã là Node.js, Java hay C#, thêm một service Python chỉ để làm CRUD là thêm một stack nữa phải bảo trì. FastAPI toả sáng ở các <strong>service lấy API làm trung tâm</strong>, nhất là những service đứng cạnh thư viện Python — model ML, pipeline RAG, công cụ dữ liệu — nơi đằng nào cũng phải dùng Python.</p>',
      prereq: [
        { href: '/courses/python', title: 'Python for Backend & AI', why: 'Hàm, class, type hint và async/await cơ bản — FastAPI dựng hoàn toàn trên những thứ này.' },
        { href: '/courses/postgresql', title: 'PostgreSQL', why: 'SQL cơ bản cho Chương 4 (SQLModel/SQLAlchemy và Alembic).' },
        { href: '/courses/docker', title: 'Docker', why: 'Chỉ cần từ Bài 10.2, để đóng gói và đưa lên. Trước đó bạn chỉ cần Python.' },
        { href: '/courses/api-design', title: 'API & System Design', why: 'Không bắt buộc: một endpoint REST và mã trạng thái tốt trông thế nào.' },
      ],
      jobs: '<p>FastAPI hay xuất hiện trong tin tuyển <strong>lập trình viên backend Python</strong>, <strong>kỹ sư ứng dụng AI/LLM</strong> và <strong>kỹ sư ML</strong> — nơi một model hay pipeline RAG phải được phục vụ thành API. Phỏng vấn hỏi các câu ở Phần 1, rồi thường cho một bài nhỏ: "dựng endpoint validate payload này và trả kết quả có phân trang", cộng câu hỏi về xác thực (JWT), test và cách bạn deploy.</p><p><strong>Nếu bạn đã biết Node.js/Express:</strong> decorator <code>@app.get("/items/{id}")</code> chính là <code>app.get("/items/:id", …)</code>; Pydantic model thay cho schema zod; <code>Depends</code> thay cho middleware gắn <code>req.user</code>; Uvicorn đóng vai tiến trình Node. Khái niệm mang sang được hết — khoá sẽ chỉ ra từng chỗ tương ứng khi đi qua.</p>',
      roadmap: true,
      studyPlan: [
        'Đi theo thứ tự routing → data → auth → AI streaming → deploy: Chương 1–3 (route, Pydantic, Depends), 4 (database), 5 (xác thực), 6–7 (tác vụ nền, streaming), 8–10 (lỗi, test, Docker).',
        'Luôn mở <code>/docs</code> khi code: sau mỗi thay đổi, thử endpoint ở đó và đọc schema được sinh ra.',
        'Viết test cho mỗi endpoint ngay trong buổi bạn viết endpoint đó (Chương 9 hệ thống hoá việc này, nhưng hãy bắt đầu sớm).',
        'Nuôi một API duy nhất suốt khoá — dự án cuối là API AI có streaming, nên chương nào cũng thêm một phần thật vào đó.',
      ],
      related: [
        { href: '/courses/nodejs', title: 'Node.js', why: 'Học kèm: cùng các khái niệm backend nhưng bằng JavaScript, tiện để so sánh.' },
        { href: '/courses/authentication', title: 'Authentication', why: 'Học kèm: JWT, OAuth2 và session chuyên sâu, phía sau Chương 5.' },
        { href: '/courses/rag-vector-search', title: 'RAG, Embeddings & Vector Search', why: 'Học sau: đặt pipeline truy hồi phía sau các endpoint FastAPI.' },
        { href: '/courses/llm-apps', title: 'Building AI Apps with LLMs', why: 'Học sau: dựng ứng dụng hoàn chỉnh quanh API của LLM.' },
        { href: '/courses/background-jobs', title: 'Queues & Background Jobs', why: 'Học sau: hàng đợi job thật khi background task của FastAPI không còn đủ.' },
      ],
      projects: [
        'API "hỏi tài liệu" có streaming: tải văn bản lên, đặt câu hỏi, câu trả lời LLM chảy dần qua SSE (đúng dạng dự án cuối khoá).',
        'API đăng ký khoá học có đăng nhập JWT, vai trò (sinh viên/giảng viên), phân trang và test pytest đầy đủ.',
        'Service gắn nhãn ảnh: tải file lên, xử lý trong tác vụ nền, hỏi hoặc nhận trạng thái theo luồng.',
        'Rút gọn link có giới hạn lượt gọi, thống kê lượt bấm trong PostgreSQL và deploy bằng Docker.',
        'Một microservice Python phục vụ model scikit-learn, đứng cạnh một backend Node.js có sẵn.',
      ],
      summary: [
        'Validate ngay ở cửa (HTTP 422) chặn dữ liệu xấu trước khi nó làm sập thứ gì đó ba tầng bên dưới.',
        'Chọn FastAPI cho service lấy API làm trung tâm, nhất là cạnh code AI/ML bằng Python; chọn Django cho website đầy đủ có trang quản trị.',
        'Học trước Python và SQL cơ bản; Docker để tới Chương 10 cũng được; khoá đi routing → data → auth → AI streaming → deploy.',
      ],
      next: 'Bài 0.1 — cài đặt FastAPI và chạy server đầu tiên.',
    },
  },
};
