/**
 * Bài mở đầu khoá API Gateway (Kong) — soạn 21/12/2026 theo luật mở đầu 6 ý (xem ../mo-dau.mjs).
 * Chỉ dùng sự kiện kiểm được ở nguồn chính thống (liên kết kèm theo); không có số đo nào tự đặt ra.
 */
export default {
  'api-gateway-0-8-bat-dau-tai-day': {
    description: 'API Gateway là gì bằng hình ảnh lễ tân toà nhà, nó khác Nginx/load balancer/service mesh ra sao, ai đang dùng (Netflix Zuul, Amazon API Gateway), và nginx đang đứng ở cửa cuongthai.com thế nào.',
    en: {
      lead: 'Welcome. If you have built one REST API and wondered what happens when a system grows to ten services, this lesson is for you. No commands yet: in fifteen minutes you will know what an API gateway is, why big systems put one at the front door, how it differs from Nginx and a load balancer, and where you have already met one.',
      picture: { body: '<p>Picture the <strong>reception desk of an office tower</strong>. Visitors do not wander to the 14th floor on their own. They stop at one desk: the receptionist checks their ID, writes them into the log book, tells them which lift to take, and turns away anyone who has come too many times today. The companies upstairs never deal with strangers — they trust the desk.</p><p>An API gateway is that desk for a backend. Every request from a web page, a mobile app or a partner arrives at <em>one address</em>. The gateway checks the token, counts how often this caller has called, writes a log line, and forwards the request to the right internal service.</p>' },
      oneLine: 'an API gateway is a single entry point that sits in front of many backend services and handles routing, authentication, rate limiting, logging and similar cross-cutting jobs once, so every service does not have to.',
      what: '<p>The idea grew with <strong>microservices</strong> in the early 2010s: once an app is split into many services, each client would otherwise need to know many addresses, and every service would re-implement login checks and limits. Netflix open-sourced its gateway <strong>Zuul</strong> in 2013; <strong>Kong</strong> (built on Nginx/OpenResty) was open-sourced in 2015; Amazon launched <strong>Amazon API Gateway</strong> in 2015; Google bought the API-management company <strong>Apigee</strong> in 2016. The pattern itself is described on microservices.io as the "API Gateway" and "Backend for Frontend" patterns.</p>',
      neighbors: [
        { k: 'Reverse proxy (Nginx)', v: 'Forwards requests and serves TLS. A gateway is a reverse proxy <em>plus</em> API concerns: consumers, keys, JWT checks, per-caller quotas, plugins. Kong itself runs on top of Nginx.' },
        { k: 'Load balancer', v: 'Spreads traffic over copies of the <em>same</em> service. A gateway decides <em>which</em> service a request goes to; it often load-balances too.' },
        { k: 'Service mesh (Istio, Linkerd)', v: 'Handles traffic <em>between</em> services inside the cluster (east–west). The gateway handles traffic coming <em>in</em> from outside (north–south).' },
        { k: 'Kubernetes Ingress', v: 'A Kubernetes object for HTTP routing into a cluster; many gateways (Kong included) can act as an Ingress controller.' },
      ],
      realWorld: [
        { name: 'Netflix — Zuul', v: 'Netflix built Zuul as the front door for all requests to its streaming backend and open-sourced it.', src: 'https://github.com/Netflix/zuul' },
        { name: 'Amazon API Gateway', v: 'A managed AWS service to create, publish and protect APIs in front of Lambda functions or HTTP services.', src: 'https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html' },
        { name: 'Kong Gateway', v: 'The open-source gateway this course runs in Docker; configuration through an Admin API or declarative files.', src: 'https://docs.konghq.com/gateway/latest/' },
        { name: 'This website', v: 'cuongthai.com puts Nginx at the front: one address, TLS, then <code>/api/</code> goes to the backend container and everything else to the Next.js container. That is the simplest form of a front door — Chapter 0 shows where a real gateway would add more.' },
      ],
      outcomes: [
        'Explain an API gateway in plain words, and say when a system does <strong>not</strong> need one.',
        'Run Kong with Docker Compose and declare services and routes.',
        'Turn on authentication (API keys, JWT, OAuth2), rate limiting, caching and CORS at the gateway.',
        'Log and measure traffic, version APIs and roll out a canary release.',
        'Choose between Kong, Nginx, AWS API Gateway and Apigee — and answer the gateway questions of a system-design interview.',
      ],
      terms: [
        { k: 'API gateway', v: 'Single entry point in front of many services.' },
        { k: 'Service / route', v: 'In Kong: a service is a backend; a route is the rule (path, host, method) that sends requests to it.' },
        { k: 'Plugin', v: 'A feature switched on at the gateway: key-auth, jwt, rate-limiting, cors…' },
        { k: 'Rate limiting', v: 'Capping how many requests a caller may make per time window (HTTP 429 when exceeded).' },
        { k: 'North–south / east–west', v: 'Traffic entering the system vs traffic between internal services.' },
      ],
      summary: [
        'A gateway is the reception desk of a backend: one address, checks once, forwards to the right service.',
        'It is a reverse proxy plus API concerns; it differs from a load balancer (same service, many copies) and a service mesh (traffic inside).',
        'Netflix (Zuul), AWS (API Gateway), Kong and Apigee are the well-known implementations; this site uses plain Nginx at the front.',
      ],
      next: '"Start here" part 2 — when you need a gateway, when it is just extra weight, and the map of the whole course.',
    },
    vi: {
      lead: 'Chào bạn. Nếu bạn đã làm được một REST API và từng tự hỏi chuyện gì xảy ra khi hệ thống lớn lên thành mười service, thì bài này dành cho bạn. Chưa có lệnh nào: trong mười lăm phút bạn sẽ biết API Gateway là gì, vì sao hệ thống lớn đặt nó ở cửa, nó khác Nginx và load balancer chỗ nào, và bạn đã gặp nó ở đâu.',
      picture: { body: '<p>Hãy hình dung <strong>quầy lễ tân của một toà nhà văn phòng</strong>. Khách không tự đi lên tầng 14. Ai cũng dừng ở một quầy: lễ tân kiểm tra giấy tờ, ghi vào sổ, chỉ thang máy nào, và từ chối người đã vào quá nhiều lần trong ngày. Các công ty trên lầu không phải tiếp người lạ — họ tin quầy lễ tân.</p><p>API Gateway chính là quầy lễ tân đó cho backend. Mọi request từ trang web, ứng dụng điện thoại hay đối tác đều tới <em>một địa chỉ</em>. Gateway kiểm token, đếm người này đã gọi bao nhiêu lần, ghi một dòng log, rồi chuyển request tới đúng service bên trong.</p>' },
      oneLine: 'API Gateway là một cửa vào duy nhất đứng trước nhiều service backend, lo chia đường, xác thực, giới hạn lượt gọi, ghi log và các việc dùng chung khác MỘT lần, để từng service khỏi phải tự làm lại.',
      what: '<p>Ý tưởng này lớn lên cùng <strong>microservices</strong> đầu thập niên 2010: khi ứng dụng tách thành nhiều service, mỗi client sẽ phải nhớ nhiều địa chỉ, và service nào cũng tự viết lại phần kiểm đăng nhập, giới hạn lượt gọi. Netflix công bố mã nguồn gateway <strong>Zuul</strong> năm 2013; <strong>Kong</strong> (chạy trên nền Nginx/OpenResty) mở mã năm 2015; Amazon ra mắt <strong>Amazon API Gateway</strong> năm 2015; Google mua công ty quản lý API <strong>Apigee</strong> năm 2016. Bản thân mẫu thiết kế được mô tả trên microservices.io với tên "API Gateway" và "Backend for Frontend".</p>',
      neighbors: [
        { k: 'Reverse proxy (Nginx)', v: 'Chuyển tiếp request và lo TLS. Gateway là reverse proxy <em>cộng thêm</em> phần việc của API: consumer, khoá, kiểm JWT, hạn mức theo từng người gọi, plugin. Chính Kong cũng chạy trên Nginx.' },
        { k: 'Load balancer', v: 'Chia tải cho nhiều bản sao của <em>cùng một</em> service. Gateway quyết định request đi tới service <em>nào</em>; nó thường kiêm luôn chia tải.' },
        { k: 'Service mesh (Istio, Linkerd)', v: 'Lo lưu lượng <em>giữa</em> các service bên trong cụm (đông–tây). Gateway lo lưu lượng từ ngoài <em>vào</em> (bắc–nam).' },
        { k: 'Ingress của Kubernetes', v: 'Đối tượng Kubernetes để chia đường HTTP vào cụm; nhiều gateway (kể cả Kong) làm được Ingress controller.' },
      ],
      realWorld: [
        { name: 'Netflix — Zuul', v: 'Netflix dựng Zuul làm cửa trước cho mọi request tới backend xem phim, rồi công bố mã nguồn.', src: 'https://github.com/Netflix/zuul' },
        { name: 'Amazon API Gateway', v: 'Dịch vụ AWS có sẵn để tạo, công bố và bảo vệ API đứng trước hàm Lambda hoặc service HTTP.', src: 'https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html' },
        { name: 'Kong Gateway', v: 'Gateway mã nguồn mở mà khoá này chạy bằng Docker; cấu hình qua Admin API hoặc tệp khai báo.', src: 'https://docs.konghq.com/gateway/latest/' },
        { name: 'Chính trang web này', v: 'cuongthai.com đặt Nginx ở cửa: một địa chỉ, TLS, rồi <code>/api/</code> đi vào container backend còn lại đi vào container Next.js. Đó là dạng đơn giản nhất của "cửa trước" — Mục 0 chỉ ra một gateway thật sẽ thêm gì vào đó.' },
      ],
      outcomes: [
        'Giải thích API Gateway bằng lời đời thường, và biết khi nào hệ thống <strong>không</strong> cần nó.',
        'Chạy Kong bằng Docker Compose, khai báo service và route.',
        'Bật xác thực (API key, JWT, OAuth2), giới hạn lượt gọi, cache và CORS ở tầng gateway.',
        'Ghi log và đo lưu lượng, đánh phiên bản API và triển khai canary.',
        'Chọn giữa Kong, Nginx, AWS API Gateway và Apigee — và trả lời câu hỏi về gateway trong phỏng vấn System Design.',
      ],
      terms: [
        { k: 'API gateway', v: 'Cửa vào duy nhất đứng trước nhiều service.' },
        { k: 'Service / route', v: 'Trong Kong: service là một backend; route là luật (path, host, method) gửi request tới nó.' },
        { k: 'Plugin', v: 'Một tính năng bật ở gateway: key-auth, jwt, rate-limiting, cors…' },
        { k: 'Rate limiting', v: 'Giới hạn số request một người gọi được trong một khoảng thời gian (vượt ⇒ HTTP 429).' },
        { k: 'Bắc–nam / đông–tây', v: 'Lưu lượng từ ngoài vào hệ thống so với lưu lượng giữa các service bên trong.' },
      ],
      summary: [
        'Gateway là quầy lễ tân của backend: một địa chỉ, kiểm một lần, chuyển tới đúng service.',
        'Nó là reverse proxy cộng phần việc của API; khác load balancer (một service, nhiều bản sao) và service mesh (lưu lượng bên trong).',
        'Netflix (Zuul), AWS (API Gateway), Kong và Apigee là các bản nổi tiếng; trang này dùng Nginx thuần ở cửa.',
      ],
      next: '"Bắt đầu tại đây" phần 2 — khi nào cần gateway, khi nào nó chỉ là gánh nặng, và bản đồ toàn khoá.',
    },
  },
  'api-gateway-0-9-bat-dau-khi-nao-can': {
    description: 'Khi nào cần gateway và khi nào không (một monolith vs nhiều service vs nhiều loại client), cần học gì trước, học xong làm việc gì, bản đồ 0→cuối khoá và các khoá học kèm.',
    en: {
      lead: 'Part 1 showed what a gateway is. This part answers the harder question — <em>do I need one?</em> — then gives you the prerequisites, the jobs this skill feeds into, the full course map and a study plan.',
      withoutIt: [
        { title: 'Ten services, ten login checks.', body: 'Without a shared front door every service validates tokens its own way. One team forgets to check token expiry, and that one service becomes the way in. A gateway checks once, the same way, for everyone.' },
        { title: 'Clients that know your internals.', body: 'If the mobile app calls <code>orders.internal:8081</code> and <code>users.internal:8082</code> directly, you can never move or split a service without shipping a new app version. Behind a gateway, the public address stays the same.' },
        { title: 'No brake when traffic spikes.', body: 'A buggy client retrying in a loop, or a scraper, can flood one service. Rate limits at the gateway return 429 before the request ever reaches your database.' },
      ],
      whenNot: '<p>One monolith with one web client usually does <strong>not</strong> need a gateway: Nginx (or the framework itself) already terminates TLS and serves one backend — exactly how cuongthai.com runs today. A gateway starts to pay off when you have <strong>several services</strong>, <strong>several kinds of client</strong> (web, mobile, partners with API keys), or must sell an API with quotas per customer. Adding it earlier only adds one more thing that can go down — Chapter 0 lesson 0.1 compares the options, and later chapters cover what happens when the gateway itself fails.</p>',
      prereq: [
        { href: '/courses/api-design', title: 'API Design', why: 'Know what a good REST endpoint looks like before you put a door in front of it.' },
        { href: '/courses/nginx', title: 'Nginx', why: 'Reverse proxy, upstreams and TLS — the layer a gateway is built on.' },
        { href: '/courses/authentication', title: 'Authentication', why: 'JWT and OAuth2, which the gateway will check for you in Chapter 2.' },
        { href: '/courses/docker', title: 'Docker', why: 'Every lab runs Kong and the sample services with Docker Compose.' },
      ],
      jobs: '<p>Gateways sit at the junction of <strong>backend</strong>, <strong>DevOps/platform</strong> and <strong>security</strong> work. Backend developers configure routes and auth for their services; platform/DevOps engineers run the gateway cluster, its monitoring and its rollouts; API product teams use it for keys and quotas. "Design a rate limiter" and "what sits in front of your microservices?" are standard system-design interview questions.</p>',
      roadmap: true,
      studyPlan: [
        'Do the chapters in order — each lab builds on the gateway from the previous one.',
        'Type every command yourself in the lab; read the expected output before you run it, then compare.',
        'After each chapter, write two sentences: what problem the feature solves, and what breaks if it is misconfigured.',
        'Keep one small project (below) running the whole way and add each chapter to it.',
      ],
      related: [
        { href: '/courses/system-design', title: 'System Design', why: 'Alongside: where the gateway sits in a whole system, and the interview questions about it.' },
        { href: '/courses/kubernetes', title: 'Kubernetes', why: 'After: Ingress controllers and running a gateway inside a cluster.' },
        { href: '/courses/observability-monitoring', title: 'Observability & Monitoring', why: 'Alongside: the Prometheus/Grafana dashboards the gateway feeds.' },
        { href: '/courses/software-architecture', title: 'Software Architecture', why: 'After: microservices, BFF and the trade-offs behind splitting a system.' },
      ],
      projects: [
        'One Kong gateway in front of a Node.js service and a Spring Boot service, with JWT checked at the gateway.',
        'A public weather/quote API with free and pro plans (API keys + per-plan rate limits).',
        'A Backend-for-Frontend: one endpoint for a mobile screen that aggregates three services.',
        'Canary release: send 10% of traffic to v2 of a service and roll back from the gateway.',
        'A dashboard of latency, error rate and 429s per consumer, fed by gateway logs.',
      ],
      summary: [
        'You need a gateway when you have many services, many client types or must sell an API with quotas — not for one monolith.',
        'Learn API Design, Nginx, Authentication and Docker first; System Design and Kubernetes go well alongside and after.',
        'The course goes from "why" to routing, auth, rate limiting, caching, observability, releases and failure cases.',
      ],
      next: 'Lesson 0.1 — gateway vs reverse proxy vs load balancer vs service mesh, side by side.',
    },
    vi: {
      lead: 'Phần 1 cho biết gateway là gì. Phần này trả lời câu khó hơn — <em>mình có cần nó không?</em> — rồi đưa bạn kiến thức cần có trước, công việc mà kỹ năng này dẫn tới, bản đồ toàn khoá và cách học.',
      withoutIt: [
        { title: 'Mười service, mười kiểu kiểm đăng nhập.', body: 'Không có cửa chung thì mỗi service tự kiểm token theo cách riêng. Một nhóm quên kiểm hạn token, và đúng service đó thành lối vào cho kẻ xấu. Gateway kiểm một lần, một cách, cho tất cả.' },
        { title: 'Client biết cả cấu trúc bên trong.', body: 'Nếu ứng dụng điện thoại gọi thẳng <code>orders.internal:8081</code> và <code>users.internal:8082</code>, bạn không bao giờ dời hay tách service được mà không phát hành bản ứng dụng mới. Đứng sau gateway, địa chỉ công khai giữ nguyên.' },
        { title: 'Không có phanh khi lưu lượng tăng vọt.', body: 'Một client lỗi gọi lại liên tục, hay một con bot cào dữ liệu, có thể nhấn chìm một service. Giới hạn lượt gọi ở gateway trả 429 trước khi request chạm tới database.' },
      ],
      whenNot: '<p>Một monolith với một client web thường <strong>không</strong> cần gateway: Nginx (hoặc chính framework) đã lo TLS và phục vụ một backend — đúng như cuongthai.com đang chạy. Gateway bắt đầu đáng tiền khi có <strong>nhiều service</strong>, <strong>nhiều loại client</strong> (web, điện thoại, đối tác dùng API key), hoặc phải bán API có hạn mức theo khách. Thêm sớm hơn chỉ là thêm một thứ có thể sập — bài 0.1 so sánh các lựa chọn, và các chương sau nói chuyện khi chính gateway hỏng.</p>',
      prereq: [
        { href: '/courses/api-design', title: 'API Design', why: 'Biết một endpoint REST tốt trông thế nào trước khi đặt cửa đứng trước nó.' },
        { href: '/courses/nginx', title: 'Nginx', why: 'Reverse proxy, upstream và TLS — tầng mà gateway dựng lên trên.' },
        { href: '/courses/authentication', title: 'Authentication', why: 'JWT và OAuth2, thứ gateway sẽ kiểm thay bạn ở Chương 2.' },
        { href: '/courses/docker', title: 'Docker', why: 'Mọi lab chạy Kong và các service mẫu bằng Docker Compose.' },
      ],
      jobs: '<p>Gateway nằm ở chỗ giao giữa việc <strong>backend</strong>, <strong>DevOps/platform</strong> và <strong>bảo mật</strong>. Lập trình viên backend cấu hình route và xác thực cho service của mình; kỹ sư platform/DevOps vận hành cụm gateway, giám sát và triển khai nó; nhóm sản phẩm API dùng nó để cấp khoá và hạn mức. "Thiết kế bộ giới hạn lượt gọi" và "cái gì đứng trước các microservice của bạn?" là câu hỏi quen thuộc trong phỏng vấn System Design.</p>',
      roadmap: true,
      studyPlan: [
        'Học các chương theo thứ tự — lab chương sau dựng tiếp trên gateway của chương trước.',
        'Tự gõ mọi lệnh trong lab; đọc output mong đợi trước khi chạy, rồi so.',
        'Học xong mỗi chương viết hai câu: tính năng này giải bài toán gì, và cấu hình sai thì hỏng gì.',
        'Giữ một dự án nhỏ (bên dưới) chạy suốt khoá và thêm phần của từng chương vào đó.',
      ],
      related: [
        { href: '/courses/system-design', title: 'System Design', why: 'Học kèm: gateway nằm ở đâu trong cả hệ thống, và câu hỏi phỏng vấn về nó.' },
        { href: '/courses/kubernetes', title: 'Kubernetes', why: 'Học sau: Ingress controller và chạy gateway trong cụm.' },
        { href: '/courses/observability-monitoring', title: 'Observability & Monitoring', why: 'Học kèm: dashboard Prometheus/Grafana mà gateway cấp dữ liệu.' },
        { href: '/courses/software-architecture', title: 'Software Architecture', why: 'Học sau: microservices, BFF và cái giá của việc tách hệ thống.' },
      ],
      projects: [
        'Một gateway Kong đứng trước service Node.js và service Spring Boot, kiểm JWT ngay ở gateway.',
        'Một API thời tiết/trích dẫn công khai có gói free và pro (API key + giới hạn lượt gọi theo gói).',
        'Backend-for-Frontend: một endpoint cho một màn hình điện thoại gộp dữ liệu từ ba service.',
        'Triển khai canary: chuyển 10% lưu lượng sang bản v2 của một service và quay lui từ gateway.',
        'Dashboard độ trễ, tỉ lệ lỗi và số 429 theo từng consumer, lấy từ log của gateway.',
      ],
      summary: [
        'Cần gateway khi có nhiều service, nhiều loại client hoặc phải bán API có hạn mức — không phải cho một monolith.',
        'Học trước API Design, Nginx, Authentication và Docker; System Design và Kubernetes hợp để học kèm và học sau.',
        'Khoá đi từ "vì sao" tới chia đường, xác thực, giới hạn lượt gọi, cache, quan sát, triển khai và các tình huống hỏng.',
      ],
      next: 'Bài 0.1 — gateway, reverse proxy, load balancer và service mesh đặt cạnh nhau.',
    },
  },
};
