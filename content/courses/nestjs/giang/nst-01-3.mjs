/** Giảng theo slide — bài 1.3 (deck nst-01-3, 20 slide). EN giải thích ngắn gọn; VI tự nhiên cho người mới học. */
import { walkNst } from '../_slides.mjs';

export default walkNst(
  'nst-01-3',
  'Controllers: routes, params, query, body, status codes and headers',
  'Controller: route, param, query, body, mã trạng thái và header',
  [
    [
      1,
      'Controllers: routes, params, query, body & headers',
      `<p>Lesson 1.3 walks through every NestJS controller decorator you will use day to day, tested one by one with a real <code>curl</code> command against a running server. Beyond the happy path, we examine three traps that catch almost every beginner and finish with a real denial-of-service vulnerability that hit Express and Nest 10.</p>`,
      `<p>Bài 1.3 đi qua mọi <strong>decorator</strong> (chú thích gắn lên lớp, hàm hoặc tham số) của controller mà bạn sẽ dùng hằng ngày trong NestJS, mỗi cái đều thử bằng lệnh <code>curl</code> thật trên server đang chạy. Không chỉ phần chạy đẹp, ta sẽ mổ xẻ ba cái bẫy rất hay gặp và khép lại bằng một lỗ hổng từ chối dịch vụ có thật từng ảnh hưởng Express và Nest 10.</p>`,
    ],
    [
      2,
      'What you will get from this lesson',
      `<p>Four goals for this lesson: extracting HTTP inputs with decorators, shaping HTTP responses cleanly, avoiding three common controller traps, and understanding how <code>CVE-2024-45296</code> burned CPU in production route matching. Every snippet and output on the following slides comes directly from a real server run.</p>`,
      `<p>Bốn mục tiêu của bài: đọc dữ liệu HTTP đầu vào bằng decorator, kiểm soát phản hồi HTTP gọn gàng, né ba cái bẫy kinh điển của controller, và hiểu cách lỗ hổng <code>CVE-2024-45296</code> đốt CPU khi khớp đường dẫn. Mọi đoạn mã và kết quả ở các slide sau đều chạy thật trên server, không bịa.</p>`,
    ],
    [
      3,
      'Everyday example first: the front desk',
      `<p>Think of a controller as a hotel front desk. An HTTP request arrives as a bundle of parts — path, query string, headers, and body. Decorators unpack the exact pieces your TypeScript method needs, and when your method returns a value, Nest packs it back into an HTTP response with status code, headers, and JSON or HTML.</p>`,
      `<p>Hãy hình dung <strong>controller</strong> như quầy lễ tân của server. Một HTTP request đi vào gồm nhiều mảnh: đường dẫn (path), chuỗi truy vấn (query), header và body. Các decorator sẽ bóc đúng mảnh mà hàm TypeScript của bạn cần; khi hàm <code>return</code> kết quả, Nest tự đóng gói lại thành HTTP response gồm mã trạng thái, header và nội dung JSON hoặc HTML.</p>`,
    ],
    [
      4,
      'One decorator per part of HTTP',
      `<p>Here is the whole controller map around <code>@Controller('demo')</code>. Remember the split: input decorators such as <code>@Param</code>, <code>@Query</code>, <code>@Body</code>, and <code>@Headers</code> go on method parameters, while routing and response decorators like <code>@Get</code>, <code>@HttpCode</code>, <code>@Header</code>, and <code>@Redirect</code> sit on the method itself.</p>`,
      `<p>Đây là bản đồ đầy đủ quanh <code>@Controller('demo')</code>. Cách nhớ rất đơn giản: decorator lấy dữ liệu đầu vào (<code>@Param</code>, <code>@Query</code>, <code>@Body</code>, <code>@Headers</code>) đặt ngay trên tham số của hàm; còn decorator định tuyến và chỉnh phản hồi (<code>@Get</code>, <code>@HttpCode</code>, <code>@Header</code>, <code>@Redirect</code>) đặt trên đầu hàm.</p>`,
    ],
    [
      5,
      'Params and query: always strings',
      `<p>Calling <code>/demo/users/42</code> prints <code>"kieu":"string"</code>: even if you annotate <code>id: number</code> in TypeScript, types disappear at runtime and convert nothing. Real conversion is the job of a pipe like <code>ParseIntPipe</code> (lesson 3.3). Also notice <code>tag=a&amp;tag=b</code> turning into an array — typing a query field as a plain string breaks the moment a client repeats the key.</p>`,
      `<p>Gọi <code>/demo/users/42</code> trả về <code>"kieu":"string"</code>: dù bạn viết <code>id: number</code> trong TypeScript, kiểu dữ liệu biến mất khi chạy và không tự đổi chuỗi thành số. Việc chuyển đổi thuộc về <strong>pipe</strong> (như <code>ParseIntPipe</code> ở bài 3.3). Ngoài ra, khi lặp khoá <code>tag=a&amp;tag=b</code>, giá trị biến thành mảng — nếu cứ tin là chuỗi mà không kiểm tra (chương 4), code rất dễ vấp lỗi.</p>`,
    ],
    [
      6,
      'Trap 1: route order can swallow a route',
      `<p>Routes are checked from top to bottom in the order you declare them. Because <code>:id</code> matches any segment, declaring <code>@Get('users/:id')</code> above <code>@Get('users/me')</code> causes <code>/users/me</code> to match <code>:id</code> with <code>id = "me"</code> — the <code>toi()</code> handler is never reached. Always put fixed paths before parameterised ones.</p>`,
      `<p>Route (đường dẫn gắn với hàm xử lý) được thử lần lượt từ trên xuống dưới theo đúng thứ tự bạn khai báo. Vì <code>:id</code> khớp với mọi chữ, đặt <code>@Get('users/:id')</code> trước <code>@Get('users/me')</code> khiến yêu cầu <code>/users/me</code> bị nuốt luôn với <code>id = "me"</code>, còn hàm <code>toi()</code> không bao giờ chạy tới. Nguyên tắc vàng: luôn khai báo đường cố định trước đường có tham số.</p>`,
    ],
    [
      7,
      'Body, headers and default status codes',
      `<p>Nest returns <code>201 Created</code> by default for <code>POST</code> and <code>200 OK</code> for every other HTTP method. Since a login endpoint creates no new resource, add <code>@HttpCode(200)</code>. Notice the second curl too: sending <code>Content-Type: text/plain</code> leaves <code>body</code> as <code>undefined</code> because the default body parser only reads JSON and URL-encoded forms.</p>`,
      `<p>Mặc định, <code>POST</code> trả về <code>201 Created</code>, còn mọi phương thức khác trả <code>200 OK</code>. Đăng nhập không tạo mới tài nguyên nào, nên ta gắn <code>@HttpCode(200)</code> để đổi lại. Chú ý lệnh curl thứ hai: khi gửi <code>Content-Type: text/plain</code>, trường <code>nhan</code> biến mất vì bộ đọc body mặc định chỉ hiểu JSON và form URL-encoded nên <code>body</code> thành <code>undefined</code>.</p>`,
    ],
    [
      8,
      'Return types, @Header and @Redirect',
      `<p>What you return controls <code>Content-Type</code>: returning a plain string sends <code>text/html</code>, whereas returning an object or array sends <code>application/json</code>. <code>@Header</code> attaches a static response header like <code>Cache-Control: no-store</code>. For redirects, <code>@Redirect(url, 302)</code> sets a default destination, and returning <code>{ url }</code> overrides it dynamically per request.</p>`,
      `<p>Kiểu dữ liệu bạn <code>return</code> quyết định <code>Content-Type</code>: trả về chuỗi thì Nest gửi <code>text/html</code>, còn trả object hay mảng thì tự đổi thành JSON. <code>@Header</code> dùng để gắn sẵn một header tĩnh như <code>Cache-Control: no-store</code>. Với chuyển hướng, <code>@Redirect(url, 302)</code> đặt đích mặc định, còn nếu hàm trả về object <code>{ url }</code> thì Nest sẽ ghi đè đích đó cho từng request.</p>`,
    ],
    [
      9,
      'DELETE, 204 No Content and exceptions',
      `<p>A <code>DELETE</code> handler that returns nothing answers <code>200 OK</code> with <code>Content-Length: 0</code>. In REST, "deleted and nothing to say" is clearer as <code>204 No Content</code>, which you get by adding <code>@HttpCode(204)</code>. When a note is missing, simply throw <code>NotFoundException</code> — Nest’s built-in exception layer turns it into a clean 404 JSON response with zero <code>try/catch</code>.</p>`,
      `<p>Hàm <code>@Delete</code> không trả về gì sẽ cho ra <code>200 OK</code> kèm thân rỗng (<code>Content-Length: 0</code>). Theo chuẩn REST, khi đã xoá xong và không cần gửi thêm dữ liệu, nên thêm <code>@HttpCode(204)</code> để trả <code>204 No Content</code>. Khi không tìm thấy bản ghi, chỉ cần <code>throw new NotFoundException(...)</code> — tầng xử lý ngoại lệ dựng sẵn của Nest (bài 3.2) tự biến nó thành phản hồi 404 dạng JSON mà không cần <code>try/catch</code>.</p>`,
    ],
    [
      10,
      'Async handlers: Promise or Observable',
      `<p>You do not need any special glue for asynchronous work: return a <code>Promise</code> from an <code>async</code> method or an RxJS <code>Observable</code>, and Nest waits for the value before sending the HTTP response. In daily controllers, <code>async/await</code> is the standard; RxJS Observables become important later in interceptors (lesson 3.5) and microservices.</p>`,
      `<p>Với tác vụ bất đồng bộ (async), bạn chỉ việc trả về <code>Promise</code> (dùng hàm <code>async</code>) hoặc một <code>Observable</code> của thư viện RxJS — Nest tự chờ hoặc lắng nghe xong rồi mới gửi HTTP response. Hằng ngày ở controller ta chủ yếu viết <code>async/await</code>; còn <code>Observable</code> sẽ phát huy sức mạnh ở phần interceptor (bài 3.5) và microservice.</p>`,
    ],
    [
      11,
      'Trap 2: @Res() can make a request hang',
      `<p>The moment a handler injects <code>@Res()</code>, Nest switches to library-specific mode and turns off its own response handling. Your <code>return</code> statement is silently ignored. If any code branch forgets to call <code>res.json()</code> or <code>res.send()</code>, the socket stays open until the client times out — here <code>curl -m 3</code> aborted with exit code 28. You also lose result-transforming interceptors and lock the route to Express.</p>`,
      `<p>Ngay khi tham số có <code>@Res()</code>, Nest chuyển sang <strong>library-specific mode</strong> (chế độ riêng của thư viện HTTP) và tắt hoàn toàn việc tự gửi kết quả. Lệnh <code>return</code> phía dưới bị bỏ qua hoàn toàn. Chỉ cần quên gọi <code>res.json()</code> ở một nhánh <code>if</code>, kết nối sẽ treo mãi cho tới khi client hết giờ chờ — lệnh <code>curl -m 3</code> thoát với mã 28 sau 3 giây. Ngoài ra, interceptor biến đổi kết quả (bài 3.5) cũng ngừng chạy và hàm bị cột chặt vào Express.</p>`,
    ],
    [
      12,
      'The safe middle ground: passthrough',
      `<p>If you only need to touch the raw response to set a cookie or a dynamic header, pass <code>{ passthrough: true }</code> to <code>@Res()</code>. Nest keeps sending your returned object as JSON and keeps interceptors running, while <code>res.cookie()</code> still adds the <code>Set-Cookie</code> header. Reserve plain <code>@Res()</code> strictly for low-level work like streaming a file.</p>`,
      `<p>Khi bạn chỉ cần chạm nhẹ vào đối tượng <code>res</code> để gắn cookie hay header động mà vẫn muốn giữ mọi tiện ích của Nest, hãy dùng <code>@Res({ passthrough: true })</code>. Khi đó <code>res.cookie()</code> vẫn thêm được header <code>Set-Cookie</code>, còn Nest vẫn tự gửi object bạn <code>return</code> và vẫn chạy interceptor. Chỉ dùng <code>@Res()</code> trần khi làm việc cấp thấp như stream tệp lớn.</p>`,
    ],
    [
      13,
      'Express 5 wildcards: name them or get {}',
      `<p>Nest 11 and 12 run on Express 5, where wildcard routes must have an explicit name: <code>@Get('tep/*duong')</code> captures the remaining segments into a string array. Old Express 4 code written as <code>@Get('tep/*')</code> still boots with a <code>LegacyRouteConverter</code> warning, auto-converting it to <code>{*path}</code> — which silently renames the parameter to <code>"path"</code> so <code>@Param('duong')</code> comes back empty.</p>`,
      `<p>Từ Nest 11/12 (chạy trên Express 5), ký tự đại diện (wildcard) trong route bắt buộc phải có tên: <code>@Get('tep/*duong')</code> gom toàn bộ phần đường dẫn phía sau thành một mảng chuỗi. Nếu bê code cũ kiểu Express 4 là <code>@Get('tep/*')</code> sang, app vẫn khởi động kèm cảnh báo <code>LegacyRouteConverter</code> và tự đổi sang <code>{*path}</code> — vô tình đổi tên tham số thành <code>"path"</code> khiến <code>@Param('duong')</code> đọc ra rỗng <code>{}</code>.</p>`,
    ],
    [
      14,
      'Trap 3: two params in one segment',
      `<p>Putting two parameters in a single path segment like <code>/lich/:tu-:den</code> breaks as soon as the separator character appears inside the values. Calling <code>/lich/2026-12-01</code> splits into <code>tu = "2026-12"</code> and <code>den = "01"</code>. Use query parameters such as <code>?tu=2026-12-01&amp;den=2026-12-05</code> instead — they are unambiguous and avoid the regex security bug on the next slide.</p>`,
      `<p>Nhét hai tham số vào cùng một đoạn đường dẫn như <code>/lich/:tu-:den</code> rất mập mờ khi chính dấu ngăn cách (<code>-</code>) cũng xuất hiện trong dữ liệu. Gọi <code>/lich/2026-12-01</code> bị tách thành <code>tu = "2026-12"</code> và <code>den = "01"</code>. Thay vào đó hãy dùng query parameter <code>?tu=2026-12-01&amp;den=2026-12-05</code>: vừa rõ nghĩa, vừa tránh lỗ hổng bảo mật regex ở slide ngay sau.</p>`,
    ],
    [
      15,
      'Hacker’s corner — CVE-2024-45296 (ReDoS)',
      `<p>In September 2024, <code>path-to-regexp</code> (Express’s route matcher) disclosed <code>CVE-2024-45296</code>: routes with two parameters in one segment compiled into a backtracking regular expression. On a crafted 16 KB URL that almost matches, <code>0.1.7</code> and even the first patch <code>0.1.10</code> spent ~88 ms of CPU per request — quadratic growth (4× longer URL means 16× slower). On Node’s single main thread, a dozen requests per second freeze a core.</p>`,
      `<p>Tháng 9/2024, thư viện khớp route <code>path-to-regexp</code> bên dưới Express công bố lỗ hổng <strong>ReDoS</strong> (Regular Expression Denial of Service — từ chối dịch vụ bằng biểu thức chính quy) mã <code>CVE-2024-45296</code>: route kiểu <code>/:a-:b</code> sinh ra regex bị quay lui. Với một URL 16 KB cố tình chế gần khớp, cả bản <code>0.1.7</code> lẫn bản vá đầu <code>0.1.10</code> đều ngốn ~88 ms CPU (tăng theo bình phương: dài gấp 4 ⇒ chậm gấp 16). Vì Node.js chỉ có một luồng chính, chỉ cần chục request mỗi giây là đủ treo cứng một nhân CPU.</p>`,
    ],
    [
      16,
      'The incomplete fix — and how to defend',
      `<p>The timeline teaches a crucial operational lesson: Express 4.20.0 shipped <code>0.1.10</code> in September, which did not eliminate the 87.5 ms spike. The real fix arrived in <code>0.1.12</code> (<code>CVE-2024-52798</code>, Express 4.21.2) in December, and because <code>@nestjs/platform-express</code> pins an exact Express version, Nest 10 apps had to upgrade to <code>10.4.14</code>. On any Nest 10 codebase at work, run <code>npm ls path-to-regexp</code> and open a ticket if you see anything under <code>0.1.12</code>.</p>`,
      `<p>Dòng thời gian này cho thấy một bài học thực tế khi đi làm: bản vá tháng 9 (Express 4.20.0 dùng <code>0.1.10</code>) chưa vá triệt để — vẫn tốn 87,5 ms. Phải tới tháng 12 mới có <code>CVE-2024-52798</code> với <code>0.1.12</code> (Express 4.21.2), và vì <code>@nestjs/platform-express</code> ghim cứng phiên bản Express nên người dùng Nest 10 phải nâng lên tận <code>10.4.14</code>. Gặp dự án Nest 10 ở công ty, hãy chạy <code>npm ls path-to-regexp</code> — dưới <code>0.1.12</code> là phải tạo ticket nâng cấp ngay; còn Nest 11/12 chạy Express 5 với v8 đã miễn nhiễm (0 ms).</p>`,
    ],
    [
      17,
      'Practice (20 min)',
      `<p>Three short hands-on drills to cement the lesson: inspect <code>typeof</code> on path and repeated query parameters, return <code>204</code> on <code>DELETE</code> and verify with <code>curl -i</code>, and reproduce then fix a <code>@Res()</code> hang with <code>passthrough</code>. Check the green box for task 1’s answer after you predict it yourself.</p>`,
      `<p>Ba bài thực hành nhanh để nhớ sâu: kiểm tra <code>typeof</code> của tham số đường dẫn và query lặp khoá, cho <code>DELETE</code> trả về mã <code>204</code> rồi soi bằng <code>curl -i</code>, và tự tay tái hiện lỗi treo request của <code>@Res()</code> rồi sửa bằng <code>passthrough</code>. Hãy tự đoán kết quả câu 1 trước khi xem đáp án ở hộp xanh.</p>`,
    ],
    [
      18,
      'Check yourself',
      `<p>Pause and answer all three questions out loud before reading the green box: what runtime type <code>@Param('id') id: number</code> actually holds, why <code>/users/me</code> got swallowed by <code>:id</code>, and which <code>@Res</code> option lets you set a cookie without turning off Nest’s response handling.</p>`,
      `<p>Dừng lại và tự trả lời ba câu hỏi trước khi đọc hộp xanh: kiểu chạy thật của <code>@Param('id') id: number</code> là gì, vì sao <code>/users/me</code> bị <code>:id</code> nuốt mất, và dùng tuỳ chọn nào của <code>@Res</code> để đặt cookie mà không tắt cơ chế gửi phản hồi của Nest.</p>`,
    ],
    [
      19,
      'Key terms',
      `<p>Five terms to keep in your working vocabulary: <strong>route handler</strong>, <strong>route parameter</strong>, <strong>library-specific mode</strong>, <strong>passthrough</strong>, and <strong>ReDoS</strong>. The blue box lists the official NestJS docs and the two GitHub security advisories referenced in this lesson.</p>`,
      `<p>Năm thuật ngữ cốt lõi cần nhớ để đọc tài liệu và trao đổi trong nhóm: <strong>route handler</strong>, <strong>route parameter</strong>, <strong>library-specific mode</strong>, <strong>passthrough</strong> và <strong>ReDoS</strong>. Hộp xanh ghi lại các tài liệu chính thức của NestJS và hai cảnh báo bảo mật GitHub đã trích dẫn trong bài.</p>`,
    ],
    [
      20,
      'Summary',
      `<p>Five rules to carry into every NestJS controller: URL values are always strings or string arrays, POST defaults to 201 and strings send HTML, throw <code>HttpException</code> subclasses for errors, prefer <code>passthrough</code> over plain <code>@Res()</code>, and watch your route order, Express 5 named wildcards, and single-segment dual params. Next up: providers, dependency injection, and modules.</p>`,
      `<p>Năm ý chính mang theo khi viết mọi controller NestJS: dữ liệu từ URL luôn là chuỗi (hoặc mảng chuỗi), <code>POST</code> mặc định trả 201 và chuỗi gửi dạng HTML, ném lớp con <code>HttpException</code> khi báo lỗi, ưu tiên <code>passthrough</code> thay cho <code>@Res()</code> trần, và chú ý thứ tự route, wildcard có tên ở Express 5 cũng như tránh hai tham số trong một đoạn. Tiếp theo ta sẽ sang phần provider, dependency injection và module.</p>`,
    ],
  ],
);
