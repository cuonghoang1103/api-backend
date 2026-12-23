/**
 * API & System Design — Progress Test 2 (Chương 5 → 8): 24 trắc nghiệm + 2 câu lập trình. Đạt 5,0.
 * Số đo trong đề lấy từ content/courses/api-design/s05…s08 (50 client thử lại, 8/8 lượt qua giới hạn khi trust proxy = true, p99 463 ms…).
 * Câu lập trình: node content/exams/_lib/api-design-dung.mjs · Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/API-DESIGN-PT2.mjs --apply
 */
import { B, c, mcq, xep, codeQ, RUBRIC_API, ptInstructions } from './_lib/api-design-exam-kit.mjs';

const CAU = [
  // ── Chương 5 ──
  mcq('A booking request reaches the server, the answer gets lost, and the app sends it again without an idempotency key. What does the student see?',
    'Request đặt phòng tới được máy chủ, câu trả lời bị mất, và app gửi lại mà không có idempotency key. Sinh viên thấy gì?',
    [['409, a conflict with the booking that is their own', '409, xung đột với chính lượt đặt của mình'], ['201, and only one booking exists', '201, và chỉ có một lượt đặt'], ['404, because the server undid the first request when the line broke', '404, vì máy chủ đã huỷ request đầu lúc kết nối bị đứt'], ['304, because nothing has changed', '304, vì không có gì thay đổi']],
    ['This was measured in the lesson. The first request succeeded; the second one collides with it, and the message misleads. With a key the same 201 is replayed.', 'Bài học đã đo đúng chuyện này. Request đầu đã thành công; request sau va vào nó, và thông báo gây hiểu lầm. Có key thì chính câu trả lời 201 được phát lại.']),
  mcq(`The same ${c('Idempotency-Key')} arrives again, but the body now names another lab. What should the API answer?`,
    `Cùng ${c('Idempotency-Key')} đó lại tới, nhưng body giờ ghi phòng khác. API nên trả gì?`,
    [['422, the key was used for a different request', '422, key này đã dùng cho một request khác'], ['201, a replay of the first answer', '201, phát lại câu trả lời đầu'], ['201, a second booking, because the other lab is still free', '201, thêm một lượt đặt nữa, vì phòng kia vẫn còn trống'], ['409, the first request is still running', '409, request đầu vẫn đang chạy']],
    ['One key stands for one intention. Replaying would hide a client bug, and creating a booking would make the key useless. The fingerprint of the request detects it.', 'Một key đại diện cho một ý định. Phát lại sẽ che lỗi của client, còn tạo thêm lượt đặt thì key thành vô dụng. Dấu vân tay của request phát hiện được chuyện này.']),
  mcq('50 clients retry after the same outage. Backoff without jitter took 16.3 s, with jitter 4.0 s. What does jitter change?',
    '50 client cùng thử lại sau một sự cố. Lùi dần không jitter mất 16,3 giây, có jitter 4,0 giây. Jitter thay đổi điều gì?',
    [['The clients no longer come back at the same moment', 'Các client không còn quay lại cùng một lúc'], ['Each client is allowed more attempts', 'Mỗi client được thử nhiều lần hơn'], ['The server answers each request faster, because the queue is sorted', 'Máy chủ trả lời từng request nhanh hơn, vì hàng chờ đã được sắp'], ['The waiting time stops growing', 'Thời gian chờ không tăng nữa']],
    ['Doubling the wait keeps everybody in step: the crowd comes back together, only later. A random part of the wait spreads the crowd.', 'Nhân đôi thời gian chờ vẫn giữ mọi người đi cùng nhịp: cả đám quay lại cùng lúc, chỉ muộn hơn. Phần ngẫu nhiên mới dàn đám đông ra.']),
  mcq('Which failed call may a client retry automatically?', 'Client được tự động thử lại lời gọi hỏng nào?',
    [[`${c('GET /labs')} answered 503 with ${c('Retry-After: 2')}`, `${c('GET /labs')} bị trả 503 kèm ${c('Retry-After: 2')}`], [`${c('POST /bookings')} answered 422`, `${c('POST /bookings')} bị trả 422`], [`${c('POST /payments')} timed out, sent without a key`, `${c('POST /payments')} hết giờ, gửi không có key`], [`${c('GET /bookings/bk_1')} answered 404`, `${c('GET /bookings/bk_1')} bị trả 404`]],
    ['The 503 is temporary, GET is safe, and the server even says when. 422 and 404 give the same answer again, and the payment may already have happened.', '503 là tạm thời, GET thì an toàn, máy chủ còn nói rõ khi nào. 422 và 404 gọi lại vẫn thế, còn khoản thanh toán có thể đã được thực hiện.']),
  mcq('LabFlow allows 5 bookings per user in 60 seconds with a token bucket. An used all five at once. When may the sixth succeed?',
    'LabFlow cho 5 lượt đặt mỗi người trong 60 giây bằng xô token. An dùng hết năm lượt cùng lúc. Lượt thứ sáu sớm nhất thành công khi nào?',
    [['After about 12 seconds, when one token has been refilled', 'Sau khoảng 12 giây, khi một token được nạp lại'], ['After 60 seconds, when the window ends and the counter starts again', 'Sau 60 giây, khi cửa sổ kết thúc và bộ đếm bắt đầu lại từ đầu'], ['After 5 seconds, one second per booking', 'Sau 5 giây, mỗi lượt một giây'], ['Tomorrow, because the quota is used up', 'Ngày mai, vì đã hết hạn mức']],
    ['60 s ÷ 5 tokens = one token every 12 s. The bucket allows a burst and then a steady rate; a fixed window would make An wait for its end.', '60 giây ÷ 5 token = cứ 12 giây một token. Xô cho phép dồn một lúc rồi giữ nhịp đều; cửa sổ cố định mới bắt An chờ tới hết cửa sổ.']),
  mcq(`Behind one reverse proxy, ${c("app.set('trust proxy', true)")} let 8 of 8 requests pass a limit per IP. Why?`,
    `Đứng sau một reverse proxy, ${c("app.set('trust proxy', true)")} để lọt 8 trên 8 request qua giới hạn theo IP. Vì sao?`,
    [[`The client can write any address into ${c('X-Forwarded-For')}`, `Client tự ghi địa chỉ bất kỳ vào ${c('X-Forwarded-For')}`], ['The proxy removes the address of the client from each request', 'Proxy xoá địa chỉ của client khỏi từng request một'], ['All users share the address of the proxy', 'Mọi người dùng chung địa chỉ của proxy'], ['The limit is switched off for HTTPS', 'Giới hạn bị tắt khi dùng HTTPS']],
    ['true believes the whole header, including the part the attacker wrote. With the value 1 Express trusts exactly one hop, the proxy you run. Without the setting everybody would share one bucket.', 'true tin cả header, kể cả phần kẻ tấn công viết. Với giá trị 1, Express chỉ tin đúng một chặng là proxy của bạn. Không đặt gì thì mọi người dùng chung một xô.']),
  mcq('Two lab managers open the same lab and save different edits. Both get 200, and one edit is gone. Which mechanism prevents that?',
    'Hai người quản lý mở cùng một phòng và lưu hai chỉnh sửa khác nhau. Cả hai nhận 200, và một chỉnh sửa biến mất. Cơ chế nào ngăn được?',
    [[`${c('If-Match')} with the ETag that was read; an old one gets 412`, `${c('If-Match')} với ETag đã đọc; ETag cũ thì nhận 412`], [`${c('If-None-Match')}, which answers 304`, `${c('If-None-Match')}, trả về 304`], [`${c('Idempotency-Key')} on every PATCH`, `${c('Idempotency-Key')} cho mọi PATCH`], ['A rate limit that allows each manager one edit per minute and lab', 'Giới hạn tần suất cho mỗi người quản lý một chỉnh sửa mỗi phút']],
    ['The save says "only if it is still the version I saw". The second manager is told that the lab changed and can look again. If-None-Match is for cheap reads.', 'Lệnh lưu nói rõ "chỉ khi nó vẫn là bản tôi đã thấy". Người thứ hai được báo phòng đã đổi và xem lại. If-None-Match dùng để đọc cho rẻ.']),
  // ── Chương 6 ──
  mcq(`Login answers "no such e-mail" for one address and "wrong password" for another. What is the problem?`,
    `Đăng nhập trả "không có email này" với địa chỉ này và "sai mật khẩu" với địa chỉ khác. Vấn đề là gì?`,
    [['A stranger can find out who has an account', 'Người lạ dò được ai có tài khoản'], ['The password is sent back to the client', 'Mật khẩu bị gửi trả về client'], ['The user cannot see what to correct', 'Người dùng không biết sửa chỗ nào'], ['The two texts need two translations', 'Hai câu chữ cần hai bản dịch']],
    ['The API becomes a list of customers. LabFlow gives one answer for both cases; the honest user tries again anyway.', 'API thành danh sách khách hàng. LabFlow trả cùng một câu cho cả hai trường hợp; người dùng thật đằng nào cũng thử lại.']),
  mcq(`Bin is logged in correctly and requests ${c('GET /bookings/bk_7/receipt')}. The booking belongs to An, and he receives her name and e-mail. Which flaw is this?`,
    `Bin đăng nhập đúng và gọi ${c('GET /bookings/bk_7/receipt')}. Lượt đặt là của An, và anh ta nhận được tên cùng email của An. Đây là lỗi gì?`,
    [['Broken object-level authorisation: nobody asked whose booking it is', 'Hỏng phân quyền theo đối tượng: không ai hỏi lượt đặt là của ai'], ['Broken authentication: his token should have been refused as soon as he logged in', 'Hỏng xác thực: đáng lẽ token của anh ta phải bị từ chối ngay từ lúc đăng nhập'], ['Missing rate limit: he sent too many requests', 'Thiếu giới hạn tần suất: anh ta gửi quá nhiều request'], ['Missing encryption: the receipt was readable', 'Thiếu mã hoá: biên nhận đọc được']],
    ['The token is genuine, so authentication worked. The check that is missing belongs to this one object, and it has to compare the owner with the user in the token.', 'Token là thật nên xác thực đã làm đúng việc. Phép kiểm bị thiếu thuộc về đúng đối tượng này, và phải so chủ sở hữu với người trong token.']),
  mcq('Someone proposes random booking ids instead of the ownership check: "nobody can guess them". What do you answer?',
    'Có người đề nghị dùng id ngẫu nhiên thay cho phép kiểm chủ sở hữu: "không ai đoán nổi". Bạn trả lời gì?',
    [['Ids appear in links, logs and screenshots, so the check is still needed', 'Id nằm trong đường dẫn, log, ảnh chụp màn hình nên vẫn phải kiểm'], ['Random ids are fine without a check as long as they have at least 7 characters', 'Id ngẫu nhiên thì không cần kiểm, miễn là dài ít nhất 7 ký tự'], ['The check is only needed for administrators', 'Chỉ quản trị viên mới cần phép kiểm đó'], ['Random ids are slower, so the check is cheaper', 'Id ngẫu nhiên chậm hơn nên kiểm quyền rẻ hơn']],
    ['An unguessable id is not a permission. It makes scanning harder and changes nothing for a person who has seen the link once.', 'Id khó đoán không phải là quyền. Nó làm việc dò quét khó hơn và không thay đổi gì với người đã thấy đường dẫn một lần.']),
  mcq(`LabFlow loads an image from a URL the user gives. Which request does an attacker try first?`,
    `LabFlow tải ảnh từ URL người dùng đưa. Kẻ tấn công thử request nào trước tiên?`,
    [['A URL that points to a service inside your network', 'URL trỏ tới một dịch vụ bên trong mạng của bạn'], ['A URL with a very long file name', 'URL có tên tệp rất dài'], ['A URL of an image with the wrong colours', 'URL của ảnh sai màu'], ['A URL that was already used by another user', 'URL mà người khác đã dùng']],
    ['This is SSRF: your server can reach what the attacker cannot. safeFetch resolves the host name first, refuses private addresses and does not follow redirects.', 'Đây là SSRF: máy chủ của bạn với tới thứ kẻ tấn công không với tới. safeFetch phân giải tên máy trước, từ chối địa chỉ nội bộ và không đi theo chuyển hướng.']),
  mcq(`A page of another website calls the LabFlow API with ${c('fetch')} and the origin is not on the list. What did the test in Chromium show for a simple GET?`,
    `Trang của một website khác gọi API LabFlow bằng ${c('fetch')}, origin không có trong danh sách. Bài đo trong Chromium cho thấy gì với một GET đơn giản?`,
    [['The request reached the server; only the page could not read the answer', 'Request vẫn tới máy chủ; chỉ là trang đó không đọc được câu trả lời'], ['The browser stopped the request before it was sent, so the server log stayed empty', 'Trình duyệt chặn request trước khi gửi, nên log của máy chủ không có dòng nào'], ['The server answered 403 because of CORS', 'Máy chủ trả 403 vì CORS'], ['The page received the answer without the headers', 'Trang nhận được câu trả lời nhưng thiếu header']],
    ['CORS is a rule in the browser about reading, not a firewall. A JSON POST is different: the preflight stops it before the real request.', 'CORS là luật của trình duyệt về việc đọc, không phải tường lửa. POST JSON thì khác: preflight chặn trước khi có request thật.']),
  // ── Chương 7 ──
  mcq(`${c('openapi.yaml')} passes the linter with 0 errors, yet it says ${c('capacity')} is a string while the server sends a number. Which check notices?`,
    `${c('openapi.yaml')} qua linter với 0 lỗi, nhưng ghi ${c('capacity')} là chuỗi trong khi máy chủ gửi số. Phép kiểm nào phát hiện?`,
    [['A contract check that calls the running server', 'Phép kiểm hợp đồng gọi vào máy chủ đang chạy'], ['A second linter with stricter rules for names and descriptions', 'Linter thứ hai với luật chặt hơn về tên và mô tả'], ['The generated documentation page', 'Trang tài liệu được sinh ra'], ['A review of the YAML indentation', 'Soát lại thụt lề của YAML']],
    ['A linter knows whether the document is well formed, not whether it is true. In the lesson the wrong type passed lint and failed four contract checks.', 'Linter biết tài liệu có đúng dạng không, không biết nó có nói thật không. Trong bài, kiểu sai đó qua được lint và làm đỏ bốn phép kiểm hợp đồng.']),
  mcq('A pull request makes an optional request member mandatory. Which tool should stop the merge?', 'Một pull request biến một trường tuỳ chọn trong request thành bắt buộc. Công cụ nào nên chặn việc gộp?',
    [['The diff gate, which compares the old and the new contract', 'Cổng diff, so hợp đồng cũ với hợp đồng mới'], ['The type checker of the server code', 'Trình kiểm kiểu của code máy chủ'], ['The mock server, because it answers 422', 'Mock server, vì nó trả 422'], ['The load test, because every booking request becomes larger', 'Bài test tải, vì request đặt phòng nào cũng to hơn trước']],
    ['The new document is valid and the server agrees with it; only the comparison with yesterday shows that old clients will fail. The gate exits with 1.', 'Tài liệu mới hợp lệ và máy chủ khớp với nó; chỉ khi so với hôm qua mới thấy client cũ sẽ hỏng. Cổng này thoát với mã 1.']),
  mcq('The dashboard needs data from seven REST endpoints. GraphQL answered with 1 request and 838 bytes. Which cost did the lesson measure on the other side?',
    'Màn tổng quan cần dữ liệu từ bảy endpoint REST. GraphQL trả bằng 1 request, 838 byte. Bài học đo được cái giá nào ở phía bên kia?',
    [['One deep query caused 2,524 database calls', 'Một truy vấn lồng sâu gây 2.524 lần gọi cơ sở dữ liệu'], ['Each answer was larger than all seven REST answers', 'Mỗi câu trả lời to hơn cả bảy câu trả lời REST'], ['Browsers could not call the endpoint', 'Trình duyệt không gọi được endpoint đó'], ['Fields could not be renamed any more', 'Không còn đổi tên trường được nữa']],
    ['The client chooses the shape, so the server has to limit depth and cost, and it needs batching against N+1. "Not found" also arrives with status 200.', 'Client chọn hình dạng nên máy chủ phải giới hạn độ sâu và chi phí, và cần gom lô để tránh N+1. "Không tìm thấy" cũng về với mã 200.']),
  mcq('Your mock from the OpenAPI file answers 201 to a booking that overlaps another one. Is the mock broken?',
    'Mock dựng từ tệp OpenAPI trả 201 cho một lượt đặt trùng giờ lượt khác. Mock có hỏng không?',
    [['No: it knows shapes and examples, not the rules behind them', 'Không: nó biết hình dạng và ví dụ, không biết luật phía sau'], ['Yes: a mock must keep all bookings in memory', 'Có: mock phải giữ mọi lượt đặt trong bộ nhớ'], ['Yes: the contract must forbid the status 201', 'Có: hợp đồng phải cấm mã 201'], ['No: overlapping bookings are allowed until version 2', 'Không: trùng giờ được phép cho tới phiên bản 2']],
    ['The document says that 409 may come; it cannot say when. Rules are tested against the real API.', 'Tài liệu nói rằng có thể có 409; nó không nói được là khi nào. Luật phải được thử với API thật.']),
  // ── Chương 8 ──
  mcq('A screen calls 5 endpoints. Each is slower than its p99 in 1% of the calls. How often does the user meet at least one slow call?',
    'Một màn hình gọi 5 endpoint. Mỗi endpoint có 1% lời gọi chậm hơn p99. Bao nhiêu phần lượt mở màn hình gặp ít nhất một lời gọi chậm?',
    [['About 4.9%', 'Khoảng 4,9%'], ['About 1%', 'Khoảng 1%'], ['About 0.2%', 'Khoảng 0,2%'], ['About 20%', 'Khoảng 20%']],
    ['1 − 0.99⁵ = 0.049. The more calls a screen makes, the more ordinary the "rare" slow answer becomes; that is why averages hide the problem.', '1 − 0,99⁵ = 0,049. Màn hình càng gọi nhiều thì câu trả lời chậm "hiếm gặp" càng thành chuyện thường; vì thế số trung bình che mất vấn đề.']),
  mcq('A load test reports 82,460 answers in a few seconds, all very fast. What do you look at before you celebrate?',
    'Bài test tải báo 82.460 câu trả lời trong vài giây, tất cả rất nhanh. Bạn nhìn gì trước khi ăn mừng?',
    [['The status codes: most of them may be 429', 'Mã trạng thái: có thể phần lớn là 429'], ['The number of CPU cores of the laptop', 'Số nhân CPU của laptop'], ['The version of the load tool', 'Phiên bản của công cụ test tải'], ['The size of the log file', 'Kích thước tệp log']],
    ['A refusal is the fastest answer a server can give. In the lesson the limiter had answered almost everything.', 'Từ chối là câu trả lời nhanh nhất máy chủ có thể đưa. Trong bài, chính bộ giới hạn đã trả lời gần hết.']),
  mcq(`While 30 logins per second ran, the unrelated list of labs went from a p99 of 3.3 ms to 463 ms. The cause was ${c('scryptSync')}. Why does one user's login slow down another user's list?`,
    `Khi có 30 lượt đăng nhập mỗi giây, danh sách phòng không liên quan tăng p99 từ 3,3 ms lên 463 ms. Nguyên nhân là ${c('scryptSync')}. Vì sao đăng nhập của người này làm chậm danh sách của người kia?`,
    [['It occupies the only JavaScript thread for about 31 ms each time', 'Nó chiếm luồng JavaScript duy nhất khoảng 31 ms mỗi lần'], ['It locks the table of labs in the database', 'Nó khoá bảng phòng trong cơ sở dữ liệu'], ['It uses all network connections of the server until the password has been checked', 'Nó dùng hết kết nối mạng của máy chủ cho tới khi kiểm xong mật khẩu'], ['It fills the memory with password hashes', 'Nó làm đầy bộ nhớ bằng các chuỗi băm']],
    ['Everything else waits while a synchronous function runs. The asynchronous scrypt works on the thread pool; the p99 of the list fell to 8 ms.', 'Mọi thứ khác phải chờ khi một hàm đồng bộ chạy. scrypt bất đồng bộ làm việc trên thread pool; p99 của danh sách giảm còn 8 ms.']),
  mcq('Two instances of LabFlow stand behind a round-robin balancer, all data in RAM. Which feature kept working?',
    'Hai instance LabFlow đứng sau bộ cân bằng tải xoay vòng, mọi dữ liệu nằm trong RAM. Tính năng nào vẫn chạy đúng?',
    [['Checking the JWT of a request', 'Kiểm JWT của request'], ['The limit of 5 bookings per minute', 'Giới hạn 5 lượt đặt mỗi phút'], ['The replay for a repeated Idempotency-Key', 'Phát lại khi Idempotency-Key lặp lại'], ['Reading a booking that was just created', 'Đọc lại lượt đặt vừa tạo']],
    ['A signed token carries what is needed, so every instance can check it. The other three depend on something that only one process remembers.', 'Token có chữ ký mang sẵn thứ cần thiết nên instance nào cũng kiểm được. Ba thứ kia phụ thuộc điều chỉ một tiến trình nhớ.']),
  mcq('Your promise is 99.9% availability over 30 days. How much complete outage does the error budget allow?',
    'Bạn hứa độ sẵn sàng 99,9% trong 30 ngày. Ngân sách lỗi cho phép ngừng hoàn toàn bao lâu?',
    [['About 43 minutes', 'Khoảng 43 phút'], ['About 4 minutes', 'Khoảng 4 phút'], ['About 7 hours', 'Khoảng 7 giờ'], ['About 9 seconds', 'Khoảng 9 giây']],
    ['30 days have 43,200 minutes, and 0.1% of that is 43.2 minutes. A chain of four such services promises less than each one alone.', '30 ngày có 43.200 phút, 0,1% của nó là 43,2 phút. Chuỗi bốn dịch vụ như vậy hứa được ít hơn từng dịch vụ riêng lẻ.']),
  mcq('With 200 users pressing Login, useful answers fell from 136 to 12 per second. What did the limit of 8 requests in flight change?',
    'Khi 200 người cùng bấm Đăng nhập, số câu trả lời có ích giảm từ 136 xuống 12 mỗi giây. Giới hạn 8 request đang xử lý thay đổi điều gì?',
    [['Most callers get a quick 503, and the accepted ones are really served', 'Phần lớn nhận 503 thật nhanh, còn ai được nhận thì được phục vụ thật'], ['Every caller is served in the end, only a few seconds later than without a limit', 'Cuối cùng ai cũng được phục vụ, chỉ muộn hơn vài giây so với khi không giới hạn'], ['The server uses more CPU for each login', 'Máy chủ dùng nhiều CPU hơn cho mỗi lượt đăng nhập'], ['Passwords are checked with a cheaper hash', 'Mật khẩu được kiểm bằng hàm băm rẻ hơn']],
    ['Without a limit the server works on requests whose callers have given up. Shedding refuses early with Retry-After, and 123 logins per second got through.', 'Không có giới hạn thì máy chủ cặm cụi làm cho những người đã bỏ đi. Loại bớt tải là từ chối sớm kèm Retry-After, và 123 lượt mỗi giây qua được.']),
  mcq(`The database is down. ${c('/health')} (liveness) answers 200 and ${c('/ready')} answers 503. Is that right?`,
    `Cơ sở dữ liệu ngừng. ${c('/health')} (liveness) trả 200 còn ${c('/ready')} trả 503. Như vậy có đúng không?`,
    [['Yes: the process is alive, but it should not get traffic that needs the database', 'Đúng: tiến trình còn sống, nhưng không nên nhận việc cần cơ sở dữ liệu'], ['No: both must answer 503, so that the platform restarts the process until the database is back', 'Không: cả hai phải trả 503 để nền tảng khởi động lại tiến trình cho tới khi có cơ sở dữ liệu'], ['No: both must answer 200 so that nobody notices', 'Không: cả hai phải trả 200 để không ai biết'], ['Yes, but only until the certificate expires', 'Đúng, nhưng chỉ tới khi chứng chỉ hết hạn']],
    ['If liveness depended on the database, one outage would restart every instance again and again, and restarting repairs nothing.', 'Nếu liveness phụ thuộc cơ sở dữ liệu thì một sự cố sẽ khởi động lại mọi instance liên tục, mà khởi động lại chẳng sửa được gì.']),
  mcq('100 bookings are 25.5 KB of compact JSON. Which TWO measures made the answer clearly smaller in the lesson? (Choose TWO.)',
    '100 lượt đặt là 25,5 KB JSON gọn. HAI biện pháp nào làm câu trả lời nhỏ đi rõ rệt trong bài? (Chọn HAI.)',
    [['gzip or Brotli compression', 'Nén gzip hoặc Brotli'], [`Letting the client choose members with ${c('fields=')}`, `Cho client chọn trường bằng ${c('fields=')}`], ['Indenting the JSON with two spaces', 'Thụt lề JSON hai dấu cách'], [`Adding ${c('Server-Timing')} to the headers`, `Thêm ${c('Server-Timing')} vào header`]],
    ['gzip gave 1.7 KB and fields= gave 11.7 KB. Indentation did the opposite: it added 30% in development.', 'gzip còn 1,7 KB và fields= còn 11,7 KB. Thụt lề thì ngược lại: làm tăng thêm 30% ở môi trường phát triển.'], 2),
];

const Q25 = codeQ({
  id: 'PT2-25', points: 4,
  en: `<p><b>Question 25. One booking, however often the client asks.</b> The block above simulates the clock (${c('clock.ms')}) and the booking service ${c('book(userId, body)')}, which always creates a new booking. Write two functions.</p><ul>
<li>${c('createBooking(userId, key, body)')} returns ${c('{ status, body, replayed }')}. No key: 400 ${c('KEY_MISSING')}. The key is remembered per user for 24 hours. The same key with the same content replays the stored answer with ${c('replayed: true')}; with other content it is 422 ${c('KEY_REUSED')}. "Same content" ignores the order of the members. Only answers from 200 to 299 are stored: after a 503 the client may try again with the same key.</li>
<li>${c('delays(attempts, retryAfter)')} returns the waiting times in milliseconds before attempt 2, 3 and so on: 200, 400, 800 … but never more than 2000, each multiplied by ${c('jitter()')}. When ${c('retryAfter')} (in seconds) is given, no waiting time may be shorter than it.</li></ul>
<p>Error answers look like ${c('{ code: "…" }')} and have ${c('replayed: false')}.</p>`,
  vi: `<p><b>Câu 25. Một lượt đặt, client hỏi bao nhiêu lần cũng vậy.</b> Khối ở trên giả lập đồng hồ (${c('clock.ms')}) và dịch vụ đặt phòng ${c('book(userId, body)')}, dịch vụ này lần nào cũng tạo lượt mới. Viết hai hàm.</p><ul>
<li>${c('createBooking(userId, key, body)')} trả ${c('{ status, body, replayed }')}. Không có key: 400 ${c('KEY_MISSING')}. Key được nhớ theo từng người dùng trong 24 giờ. Cùng key cùng nội dung thì phát lại câu trả lời đã lưu với ${c('replayed: true')}; khác nội dung thì 422 ${c('KEY_REUSED')}. "Cùng nội dung" không xét thứ tự các trường. Chỉ lưu câu trả lời từ 200 tới 299: sau một lỗi 503, client được thử lại bằng chính key đó.</li>
<li>${c('delays(attempts, retryAfter)')} trả các khoảng chờ (mili giây) trước lần thử 2, 3 và tiếp theo: 200, 400, 800 … nhưng không quá 2000, mỗi số nhân với ${c('jitter()')}. Khi có ${c('retryAfter')} (giây), không khoảng chờ nào được ngắn hơn nó.</li></ul>
<p>Câu trả lời lỗi có dạng ${c('{ code: "…" }')} và ${c('replayed: false')}.</p>`,
  cho: String.raw`
'use strict';
const clock = { ms: 0 };
const service = { down: false, made: 0 };
function book(userId, body) {
  if (service.down) return { status: 503, body: { code: 'DEPENDENCY_DOWN' } };
  service.made += 1;
  return { status: 201, body: { id: 'bk_' + service.made, userId, labId: body.labId } };
}
const JITTER = [0.5, 1, 0.75, 1, 0.5];
let j = 0;
const jitter = () => JITTER[j++ % JITTER.length];
`,
  viet: String.raw`
function createBooking(userId, key, body) {
  // TODO: remember the answer
  return { ...book(userId, body), replayed: false };
}

function delays(attempts, retryAfter) {
  // TODO
  return [];
}
`,
  chay: String.raw`
const call = (label, user, key, body) => {
  const r = createBooking(user, key, body);
  console.log(label.padEnd(34) + r.status + ' ' + (r.body.id || r.body.code) + ' replayed=' + r.replayed + ' made=' + service.made);
};
const A = { labId: 'lab_1', start: '09:00' };
call('no key', 'u_an', undefined, A);
call('first', 'u_an', 'k1', A);
call('retry', 'u_an', 'k1', A);
call('retry, other member order', 'u_an', 'k1', { start: '09:00', labId: 'lab_1' });
call('same key, other lab', 'u_an', 'k1', { labId: 'lab_2', start: '09:00' });
call('same key, another user', 'u_binh', 'k1', A);
service.down = true;
call('service down', 'u_an', 'k2', A);
service.down = false;
call('same key after the outage', 'u_an', 'k2', A);
clock.ms += 24 * 3600 * 1000 - 1;
call('one ms before 24 h', 'u_an', 'k1', A);
clock.ms += 1;
call('exactly 24 h: forgotten', 'u_an', 'k1', A);
console.log('6 attempts        ' + JSON.stringify(delays(6)));
j = 0;
console.log('Retry-After 1     ' + JSON.stringify(delays(4, 1)));
j = 0;
console.log('one attempt       ' + JSON.stringify(delays(1)));
`,
  giai: String.raw`
const DAY = 24 * 3600 * 1000;
const stored = new Map();
const fingerprint = (body) => JSON.stringify(Object.keys(body).sort().map((k) => [k, body[k]]));

function createBooking(userId, key, body) {
  if (!key) return { status: 400, body: { code: 'KEY_MISSING' }, replayed: false };
  const slot = userId + '|' + key;            // a key belongs to one caller
  const print = fingerprint(body);
  const old = stored.get(slot);
  if (old && clock.ms - old.at < DAY) {
    if (old.print !== print) return { status: 422, body: { code: 'KEY_REUSED' }, replayed: false };
    return { status: old.status, body: old.body, replayed: true };
  }
  const r = book(userId, body);
  if (r.status >= 200 && r.status < 300) stored.set(slot, { at: clock.ms, print, status: r.status, body: r.body });
  return { ...r, replayed: false };
}

function delays(attempts, retryAfter) {
  const out = [];
  for (let i = 0; i < attempts - 1; i++) {
    const wait = Math.min(2000, 200 * 2 ** i) * jitter();
    out.push(Math.max(wait, (retryAfter || 0) * 1000));
  }
  return out;
}
`,
  rubric: RUBRIC_API,
  sai: [
    ['key dùng chung mọi người', "userId + '|' + key", 'key'],
    ['lưu cả câu trả lời lỗi', 'if (r.status >= 200 && r.status < 300) stored', 'stored'],
    ['dấu vân tay theo thứ tự trường', 'JSON.stringify(Object.keys(body).sort().map((k) => [k, body[k]]))', 'JSON.stringify(body)'],
    ['biên 24 giờ', 'clock.ms - old.at < DAY', 'clock.ms - old.at <= DAY'],
    ['jitter phá Retry-After', 'Math.max(wait, (retryAfter || 0) * 1000)', 'retryAfter ? retryAfter * 1000 * jitter() : wait'],
    ['quên trần 2000', 'Math.min(2000, 200 * 2 ** i)', '200 * 2 ** i'],
  ],
  dung: [
    ['khoá là JSON', "userId + '|' + key", 'JSON.stringify([userId, key])'],
    ['dấu vân tay bằng replacer', 'JSON.stringify(Object.keys(body).sort().map((k) => [k, body[k]]))', 'JSON.stringify(body, Object.keys(body).sort())'],
  ],
});

const Q26 = codeQ({
  id: 'PT2-26', points: 4,
  en: `<p><b>Question 26. Who may see it, and how often may they ask?</b> Write the two gates in front of a handler.</p><ul>
<li>${c('take(userId)')}: a token bucket per user with 3 tokens, one new token every 10 seconds, never more than 3. The first request of a user finds a full bucket. Return ${c('{ ok: true, remaining }')} (whole tokens left) or ${c('{ ok: false, retryAfter }')}, the whole seconds until one token is there, rounded up. Tokens grow continuously; use ${c('clock.ms')}.</li>
<li>${c('authorize(user, action, booking)')} returns 200, 401, 403 or 404. The table ${c('POLICIES')} lists for each action the allowed relations: ${c('owner')}, ${c('manager')} (role LAB_MANAGER of the lab ${c('booking.labId')}) and ${c('admin')}. No user: 401. An action that is not in the table: 403, whoever asks. No booking, or a booking the user may not even ${c('read')}: 404. The user may read it but not perform the action: 403.</li></ul>
<p>The owner is ${c('booking.userId')}; a manager has ${c('user.labs')}, the ids of the labs.</p>`,
  vi: `<p><b>Câu 26. Ai được xem, và được hỏi bao nhiêu lần?</b> Viết hai lớp cổng đứng trước handler.</p><ul>
<li>${c('take(userId)')}: xô token theo từng người, chứa 3 token, cứ 10 giây thêm một, không bao giờ quá 3. Request đầu tiên của một người thấy xô đầy. Trả ${c('{ ok: true, remaining }')} (số token nguyên còn lại) hoặc ${c('{ ok: false, retryAfter }')}, số giây nguyên tới khi có một token, làm tròn lên. Token tăng liên tục; dùng ${c('clock.ms')}.</li>
<li>${c('authorize(user, action, booking)')} trả 200, 401, 403 hoặc 404. Bảng ${c('POLICIES')} ghi cho mỗi hành động các quan hệ được phép: ${c('owner')}, ${c('manager')} (vai LAB_MANAGER của phòng ${c('booking.labId')}) và ${c('admin')}. Không có user: 401. Hành động không có trong bảng: 403, ai hỏi cũng vậy. Không có lượt đặt, hoặc lượt đặt mà người đó còn không được ${c('read')}: 404. Được đọc nhưng không được làm hành động đó: 403.</li></ul>
<p>Chủ sở hữu là ${c('booking.userId')}; người quản lý có ${c('user.labs')}, danh sách id phòng.</p>`,
  cho: String.raw`
'use strict';
const clock = { ms: 0 };
const POLICIES = {
  read: ['owner', 'manager', 'admin'],
  cancel: ['owner', 'admin'],
  checkIn: ['owner'],
};
const an = { id: 'u_an', role: 'STUDENT' };
const bin = { id: 'u_bin', role: 'STUDENT' };
const lan = { id: 'u_lan', role: 'LAB_MANAGER', labs: ['lab_1'] };
const root = { id: 'u_root', role: 'ADMIN' };
const bk = { id: 'bk_1', userId: 'u_an', labId: 'lab_1' };
const bk2 = { id: 'bk_2', userId: 'u_bin', labId: 'lab_2' };
`,
  viet: String.raw`
function take(userId) {
  // TODO
  return { ok: true, remaining: 0 };
}

function authorize(user, action, booking) {
  // TODO
  return 200;
}
`,
  chay: String.raw`
const t = (ms, user) => { clock.ms = ms; const r = take(user); console.log((ms / 1000 + ' s ' + user).padEnd(16) + (r.ok ? 'ok, ' + r.remaining + ' left' : 'wait ' + r.retryAfter + ' s')); };
for (const [ms, u] of [[0, 'u_an'], [0, 'u_an'], [0, 'u_an'], [0, 'u_an'], [0, 'u_bin'], [4500, 'u_an'], [9999, 'u_an'], [10500, 'u_an'], [15000, 'u_an'], [21000, 'u_an'], [500000, 'u_an'], [500000, 'u_an'], [500000, 'u_an'], [500000, 'u_an']]) t(ms, u);
const who = { nobody: null, an, bin, lan, root };
for (const action of ['read', 'cancel', 'checkIn', 'export']) {
  console.log(action.padEnd(9) + 'bk_1  ' + Object.entries(who).map(([n, u]) => n + '=' + authorize(u, action, bk)).join(' '));
}
console.log('read     bk_2  ' + Object.entries(who).map(([n, u]) => n + '=' + authorize(u, 'read', bk2)).join(' '));
console.log('missing        an=' + authorize(an, 'read', undefined) + ' root=' + authorize(root, 'cancel', undefined) + ' nobody=' + authorize(null, 'read', undefined));
console.log('toString       root=' + authorize(root, 'toString', bk));
`,
  giai: String.raw`
const SIZE = 3;
const EVERY = 10000;
const buckets = new Map();

function take(userId) {
  const old = buckets.get(userId) || { tokens: SIZE, at: clock.ms };
  const tokens = Math.min(SIZE, old.tokens + (clock.ms - old.at) / EVERY);
  if (tokens < 1) {
    buckets.set(userId, { tokens, at: clock.ms });
    return { ok: false, retryAfter: Math.ceil(((1 - tokens) * EVERY) / 1000) };
  }
  buckets.set(userId, { tokens: tokens - 1, at: clock.ms });
  return { ok: true, remaining: Math.floor(tokens - 1) };
}

function allowed(user, action, booking) {
  const relations = POLICIES[action];
  return (relations.includes('owner') && booking.userId === user.id)
    || (relations.includes('manager') && user.role === 'LAB_MANAGER' && (user.labs || []).includes(booking.labId))
    || (relations.includes('admin') && user.role === 'ADMIN');
}

function authorize(user, action, booking) {
  if (!user) return 401;
  if (!Object.prototype.hasOwnProperty.call(POLICIES, action)) return 403;   // unknown action: deny
  if (!booking || !allowed(user, 'read', booking)) return 404;               // do not confirm that it exists
  return allowed(user, action, booking) ? 200 : 403;
}
`,
  rubric: RUBRIC_API,
  sai: [
    ['nạp theo từng nấc trọn 10 giây', '(clock.ms - old.at) / EVERY', 'Math.floor((clock.ms - old.at) / EVERY)'],
    ['xô không có trần', 'Math.min(SIZE, old.tokens + (clock.ms - old.at) / EVERY)', 'old.tokens + (clock.ms - old.at) / EVERY'],
    ['quản lý mọi phòng', '(user.labs || []).includes(booking.labId)', 'true'],
    ['403 thay vì 404', "if (!booking || !allowed(user, 'read', booking)) return 404;", "if (!booking) return 404; if (!allowed(user, 'read', booking)) return 403;"],
    ['hành động lạ được cho qua', 'return 403;   // unknown', 'return 200;   // unknown'],
  ],
  dung: [
    ['xô tính bằng mili giây', 'Math.min(SIZE, old.tokens + (clock.ms - old.at) / EVERY)', '(Math.min(SIZE * EVERY, old.tokens * EVERY + clock.ms - old.at)) / EVERY'],
    ['quyền viết bằng if', "return allowed(user, action, booking) ? 200 : 403;", "if (allowed(user, action, booking)) return 200;\n  return 403;"],
  ],
});

export default {
  course: { slug: 'api-design' },
  exams: [{
    kind: 'FE', code: 'PT2', source: 'SAMPLE', sortOrder: 2,
    title: B('Progress Test 2: Chapters 5 to 8 (reliability, security, contracts, capacity)', 'Kiểm tra tiến độ 2: Chương 5 tới 8 (tin cậy, bảo mật, hợp đồng, sức chịu tải)'),
    description: B('The middle of the course: retries that do not book twice, rate limits, lost edits, object-level access, contract checks, and what really limits one server. 24 multiple-choice questions and 2 coding questions.', 'Phần giữa của khoá: thử lại mà không đặt hai lần, giới hạn tần suất, chỉnh sửa bị mất, quyền trên từng đối tượng, kiểm hợp đồng, và thứ thật sự giới hạn một máy chủ. 24 câu trắc nghiệm và 2 câu lập trình.'),
    durationMinutes: 75, totalPoints: 10, passMark: 5, shuffleQuestions: false, shuffleOptions: false, isPublished: true,
    instructions: ptInstructions(2, 'Chapters 5 to 8', 'Chương 5 tới 8'),
    questions: xep([...CAU, Q25, Q26]),
  }],
};
