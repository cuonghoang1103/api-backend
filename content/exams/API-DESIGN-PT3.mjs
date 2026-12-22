/**
 * API & System Design — Progress Test 3 (Chương 9 → 12): 24 trắc nghiệm + 2 câu lập trình. Đạt 5,0.
 * Số đo trong đề lấy từ content/courses/api-design/s09…s12 (cache, sharding, outbox, webhook, 50 lượt đặt cùng lúc…).
 * Câu lập trình: node content/exams/_lib/api-design-dung.mjs · Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/API-DESIGN-PT3.mjs --apply
 */
import { B, c, mcq, xep, codeQ, RUBRIC_API, ptInstructions } from './_lib/api-design-exam-kit.mjs';

const CAU = [
  // ── Chương 9 ──
  mcq(`${c('GET /bookings')} returns the bookings of the caller. Bình suddenly sees An's list; a shared cache stands in between. Which header was wrong?`,
    `${c('GET /bookings')} trả lượt đặt của người gọi. Bình bỗng thấy danh sách của An; ở giữa có một cache dùng chung. Header nào bị đặt sai?`,
    [[c('Cache-Control: public, max-age=60'), c('Cache-Control: public, max-age=60')], [c('Cache-Control: private, no-cache'), c('Cache-Control: private, no-cache')], [c('Cache-Control: no-store'), c('Cache-Control: no-store')], [c('ETag: "v7"'), c('ETag: "v7"')]],
    ['public allows every cache on the way to give the same copy to everybody. Per-user answers are private; the list of labs may be public.', 'public cho phép mọi cache trên đường đưa cùng một bản cho tất cả mọi người. Câu trả lời riêng từng người phải là private; danh sách phòng thì public được.']),
  mcq(`${c('no-cache')} and ${c('no-store')} sound alike. Which sentence is correct?`, `${c('no-cache')} và ${c('no-store')} nghe giống nhau. Câu nào đúng?`,
    [[`${c('no-cache')} may be kept but must be checked before use; ${c('no-store')} may not be kept`, `${c('no-cache')} được giữ nhưng phải hỏi lại trước khi dùng; ${c('no-store')} thì không được giữ`], [`${c('no-cache')} is for browsers; ${c('no-store')} is for proxies`, `${c('no-cache')} dành cho trình duyệt; ${c('no-store')} dành cho proxy`], [`${c('no-cache')} lasts 60 seconds; ${c('no-store')} lasts one request`, `${c('no-cache')} giữ 60 giây; ${c('no-store')} giữ một request`], ['Both forbid every copy in browsers and proxies; the two names exist only for historical reasons', 'Cả hai đều cấm giữ bản sao ở trình duyệt lẫn proxy; có hai tên gọi chỉ là do chuyện lịch sử để lại']],
    ['no-cache works together with an ETag: ask again, get a 304 without a body. Secrets such as a new API key are sent with no-store.', 'no-cache đi cùng ETag: hỏi lại, nhận 304 không có body. Bí mật như API key mới thì gửi kèm no-store.']),
  mcq('Express computes an ETag by itself and already answers 304. LabFlow still added its own check, and went from 1,033 to 9,112 requests per second. What did it do differently?',
    'Express tự tính ETag và đã trả 304 sẵn. LabFlow vẫn tự thêm phép kiểm riêng, và từ 1.033 lên 9.112 request mỗi giây. Nó làm gì khác?',
    [['It compares a version before the query runs, so the work is skipped, too', 'Nó so số phiên bản trước khi chạy truy vấn nên bỏ được cả phần tính toán'], ['It sends the 304 with a smaller header', 'Nó gửi 304 với header nhỏ hơn'], ['It stores every answer in the browser for one day, so most requests are never sent', 'Nó lưu mọi câu trả lời trong trình duyệt một ngày nên phần lớn request không được gửi đi'], ['It uses weak ETags instead of strong ones', 'Nó dùng ETag yếu thay cho ETag mạnh']],
    ['The automatic ETag is a hash of the finished body: bytes are saved, but the list was already built. A version number of the collection can be compared first.', 'ETag tự động là chuỗi băm của body đã dựng xong: tiết kiệm byte, nhưng danh sách đã phải dựng rồi. Số phiên bản của tập hợp thì so được trước.']),
  mcq('A popular cache key expires while 50 requests want it. Plain cache-aside ran the expensive query 16 to 32 times. What brings it to 1?',
    'Một khoá cache hay dùng hết hạn đúng lúc 50 request cần nó. Cache-aside thường chạy truy vấn nặng 16 tới 32 lần. Cách nào đưa về 1?',
    [['Single-flight: the first one computes, the others wait for its result', 'Single-flight: người đầu tính, những người khác chờ kết quả'], ['A longer key name that contains the schema version and the language', 'Tên khoá dài hơn, có cả phiên bản lược đồ và ngôn ngữ trong đó'], ['A shorter time to live', 'Thời gian sống ngắn hơn'], ['Deleting the key one second earlier', 'Xoá khoá sớm hơn một giây']],
    ['The stampede happens because everybody notices the missing key at once. Jitter on the TTL helps against many keys expiring together, single-flight against one hot key.', 'Giẫm đạp xảy ra vì ai cũng thấy thiếu khoá cùng một lúc. Jitter ở TTL giúp khi nhiều khoá hết hạn cùng nhau, single-flight giúp khi một khoá nóng.']),
  mcq('A student saves a note and the next screen says 404. The write went to the primary, the read to a replica that is 2 seconds behind. Which answer keeps the replica useful?',
    'Sinh viên lưu ghi chú và màn kế tiếp báo 404. Lệnh ghi vào máy chính, lệnh đọc vào bản sao chậm 2 giây. Cách nào vẫn tận dụng được bản sao?',
    [['A consistency token: the read waits for or avoids a replica that is too old', 'Token nhất quán: lệnh đọc chờ hoặc né bản sao còn quá cũ'], ['Reading everything from the primary for ever', 'Từ nay đọc mọi thứ từ máy chính'], ['A pause of 2 seconds in the app after each write, for every user and every screen', 'App dừng 2 giây sau mỗi lần ghi, với mọi người dùng và mọi màn hình'], ['Answering 200 with an empty note', 'Trả 200 với ghi chú rỗng']],
    ['The write returns its position (LSN), the read sends it back. While the replica lags, the primary answers; afterwards the replica does. Returning the written resource helps the first screen.', 'Lệnh ghi trả về vị trí của nó (LSN), lệnh đọc gửi kèm lại. Bản sao còn chậm thì máy chính trả lời; sau đó tới bản sao. Trả luôn tài nguyên vừa ghi cũng cứu được màn đầu tiên.']),
  mcq('Bookings are split over two shards by lab. Page 1,000 with offset pulled 40,000 rows, with a cursor 40. Why does offset need so many?',
    'Lượt đặt chia trên hai shard theo phòng. Trang 1.000 bằng offset kéo 40.000 hàng, bằng cursor 40 hàng. Vì sao offset cần nhiều thế?',
    [['Each shard must send everything before the page, because it cannot know the common order', 'Mỗi shard phải gửi mọi thứ đứng trước trang, vì nó không biết thứ tự chung'], ['Each shard sends the page 1,000 times', 'Mỗi shard gửi trang đó 1.000 lần'], ['The shards first copy the missing rows from each other, so every row is sent more than once', 'Các shard phải chép hàng còn thiếu của nhau trước, nên hàng nào cũng bị gửi hơn một lần'], ['Offset reads the rows of deleted bookings, too', 'Offset đọc cả hàng của lượt đã xoá']],
    ['Position 20,000 of the whole list may lie anywhere in either shard. "After this value" can be answered by each shard alone, and 2 × 20 rows are merged.', 'Vị trí 20.000 của cả danh sách có thể nằm ở bất kỳ đâu trong mỗi shard. "Sau giá trị này" thì mỗi shard tự trả lời được, rồi trộn 2 × 20 hàng.']),
  // ── Chương 10 ──
  mcq('A report takes 114 seconds, the proxy gives up after 100. The user sees 524 and clicks again. What is the state of the server?',
    'Một báo cáo mất 114 giây, proxy bỏ cuộc sau 100 giây. Người dùng thấy 524 rồi bấm lại. Lúc này máy chủ đang thế nào?',
    [['It works on two reports, because it never learned that the first caller left', 'Nó đang làm hai báo cáo, vì không hề biết người gọi đầu đã bỏ đi'], ['It stopped the first report at 100 seconds', 'Nó đã dừng báo cáo đầu ở giây thứ 100'], ['It recognised the second click and continues the first report where the proxy stopped it', 'Nó nhận ra cú bấm thứ hai và làm tiếp báo cáo đầu từ chỗ proxy đã cắt'], ['It restarted, and the queue is empty', 'Nó đã khởi động lại, hàng đợi trống']],
    ['The timeout belongs to the proxy. The lesson replaced the long request by 202 with a job resource, and an idempotency key turns the second click into the same job.', 'Thời hạn là của proxy. Bài học thay request dài bằng 202 kèm tài nguyên công việc, và idempotency key biến cú bấm thứ hai thành cùng công việc đó.']),
  mcq(`${c('POST /exports')} answers 202. Which TWO headers help the client to continue? (Choose TWO.)`, `${c('POST /exports')} trả 202. HAI header nào giúp client đi tiếp? (Chọn HAI.)`,
    [[c('Location'), c('Location')], [c('Retry-After'), c('Retry-After')], [c('Allow'), c('Allow')], [c('If-Match'), c('If-Match')]],
    ['Location names the job, Retry-After says when asking makes sense. Allow belongs to 405, and If-Match is sent by the client when it saves.', 'Location chỉ ra công việc, Retry-After cho biết khi nào hỏi lại thì hợp lý. Allow thuộc về 405, còn If-Match do client gửi khi lưu.'], 2),
  mcq('The booking is written to PostgreSQL, then the event is sent to Redis. Redis was away for 1.5 seconds and 342 events were lost. Which design lost none?',
    'Lượt đặt ghi vào PostgreSQL, rồi sự kiện gửi sang Redis. Redis vắng mặt 1,5 giây và mất 342 sự kiện. Thiết kế nào không mất sự kiện nào?',
    [['An outbox row in the same transaction, sent later by a relay', 'Một hàng outbox trong cùng transaction, relay gửi sau'], ['Sending the event first and writing the booking after it', 'Gửi sự kiện trước rồi mới ghi lượt đặt'], ['Sending each event twice', 'Gửi mỗi sự kiện hai lần'], ['A larger memory for Redis', 'Thêm bộ nhớ cho Redis']],
    ['Two systems cannot be written atomically, one table can. If the relay dies after sending, the event is sent again, so consumers must recognise duplicates.', 'Không ghi được hai hệ thống một cách nguyên tử, nhưng một bảng thì được. Relay chết sau khi gửi thì sự kiện được gửi lại, nên bên nhận phải nhận ra bản trùng.']),
  mcq('A consumer handles 1,000 events with crashes in between. Marking the event as done first lost 21, no marking gave 17 duplicates. What gives exactly 1,000 effects?',
    'Một bên nhận xử lý 1.000 sự kiện, thỉnh thoảng bị sập. Đánh dấu xong trước thì mất 21, không đánh dấu thì trùng 17. Cách nào cho đúng 1.000 lần tác dụng?',
    [['Writing the effect and the event id in one transaction', 'Ghi tác dụng và id sự kiện trong một transaction'], ['Marking the event twice, once before and once after the work', 'Đánh dấu sự kiện hai lần, một lần trước và một lần sau khi làm'], ['Waiting one second between two events', 'Chờ một giây giữa hai sự kiện'], ['Asking the sender to send each event once', 'Yêu cầu bên gửi chỉ gửi mỗi sự kiện một lần']],
    ['Either both are stored or neither is, whatever the moment of the crash. The sender can only promise "at least once".', 'Hoặc cả hai được lưu, hoặc không cái nào, dù sập vào lúc nào. Bên gửi chỉ hứa được "ít nhất một lần".']),
  mcq('The booking list must show changes made by others within a second. Traffic flows only from server to browser. What did the lesson choose for LabFlow, and why?',
    'Danh sách đặt phòng phải hiện thay đổi của người khác trong vòng một giây. Dữ liệu chỉ đi từ máy chủ tới trình duyệt. Bài học chọn gì cho LabFlow, và vì sao?',
    [[`SSE: plain HTTP, and ${c('Last-Event-ID')} fills the gap after a reconnect`, `SSE: HTTP thường, và ${c('Last-Event-ID')} bù đoạn thiếu sau khi nối lại`], ['Polling every 2 seconds: it needs the fewest requests, and the delay is always 0 ms', 'Hỏi lại mỗi 2 giây: cách này tốn ít request nhất, và độ trễ lúc nào cũng là 0 ms'], ['WebSocket: the only way that can reach a browser', 'WebSocket: cách duy nhất tới được trình duyệt'], ['Webhooks: the browser gives the server a URL', 'Webhook: trình duyệt đưa cho máy chủ một URL']],
    ['SSE delivered in 0 to 1 ms and needs no second protocol. Polling was 1.1 s late at the median, WebSocket pays off when the client talks a lot, and a browser cannot receive a webhook.', 'SSE đưa tin trong 0 tới 1 ms và không cần giao thức thứ hai. Polling trễ trung vị 1,1 giây, WebSocket đáng dùng khi client nói nhiều, còn trình duyệt thì không nhận webhook được.']),
  mcq('A webhook receiver parses the JSON, writes it again as text and computes the signature. Honest messages from a Python sender are refused. Why?',
    'Bên nhận webhook đọc JSON, viết lại thành chữ rồi tính chữ ký. Tin thật từ một bên gửi viết bằng Python bị từ chối. Vì sao?',
    [['The same data has other bytes: spaces and escapes differ', 'Cùng dữ liệu nhưng khác byte: khoảng trắng và ký tự thoát khác nhau'], ['Python uses another hash function for HMAC', 'Python dùng hàm băm khác cho HMAC'], ['JSON from Python has no numbers', 'JSON từ Python không có số'], ['A Python sender has to encode the shared secret in UTF-16 first', 'Bên gửi viết bằng Python phải mã hoá bí mật dùng chung sang UTF-16 trước khi ký']],
    ['The signature covers bytes, not meaning. Keep the raw body, verify it, and only then parse.', 'Chữ ký tính trên byte, không phải trên ý nghĩa. Giữ body thô, kiểm nó, rồi mới đọc JSON.']),
  mcq('A receiver needs 3 seconds to send an e-mail, the webhook sender waits 2. The customer got 5 e-mails. What repairs both the number and the time?',
    'Bên nhận cần 3 giây để gửi một email, bên gửi webhook chỉ chờ 2 giây. Khách nhận 5 email. Cách nào sửa được cả số lượng lẫn thời gian?',
    [['Store the event id, answer 202 at once, and send the e-mail afterwards', 'Lưu id sự kiện, trả 202 ngay, rồi gửi email sau'], ['Answer 500 after 2 seconds', 'Trả 500 sau 2 giây'], ['Ask the sender for a timeout of 10 seconds', 'Xin bên gửi tăng thời hạn lên 10 giây'], ['Send the e-mail first, before the signature and the time stamp are checked', 'Gửi email ngay từ đầu, trước cả khi kiểm chữ ký và dấu thời gian']],
    ['With the fast answer the sender tried once and was served in 21 ms. The stored id protects against the repeats that will come anyway.', 'Trả lời nhanh thì bên gửi chỉ thử một lần và xong trong 21 ms. Id đã lưu chống lại những lần lặp mà sớm muộn cũng tới.']),
  // ── Chương 11 ──
  mcq('The interviewer says: "Design a URL shortener." What do you do in the first minutes?', 'Người phỏng vấn nói: "Hãy thiết kế một dịch vụ rút gọn link." Bạn làm gì trong những phút đầu?',
    [['Ask who creates links, how many clicks, and what must never happen', 'Hỏi ai tạo link, bao nhiêu lượt bấm, và điều gì không bao giờ được xảy ra'], ['Draw a load balancer, a cache and three databases, and then explain each of the boxes', 'Vẽ bộ cân bằng tải, cache và ba cơ sở dữ liệu, rồi giải thích lần lượt từng hộp một'], ['Explain the difference between SQL and NoSQL', 'Giải thích khác nhau giữa SQL và NoSQL'], ['Write the code of the redirect handler', 'Viết code của handler chuyển hướng']],
    ['The answers decide everything later: read-heavy means caching, "a code must never point to somebody else’s URL" means a constraint. Boxes without numbers prove nothing.', 'Câu trả lời quyết định mọi thứ về sau: đọc nhiều thì cần cache, "mã không bao giờ được trỏ sang URL của người khác" thì cần ràng buộc. Hộp vẽ mà không có số thì chẳng chứng minh gì.']),
  mcq('The product promises click counts. The redirect uses 301, and the server counted 2 of 10 clicks. What is the reason?',
    'Sản phẩm hứa có thống kê lượt bấm. Chuyển hướng dùng 301, và máy chủ đếm được 2 trên 10 lượt. Lý do là gì?',
    [['The browser remembered the 301 and did not ask the server again', 'Trình duyệt nhớ 301 và không hỏi lại máy chủ'], ['The server counts only different IP addresses', 'Máy chủ chỉ đếm các địa chỉ IP khác nhau'], ['A 301 may not carry a Location header, so the browser looked the target up itself', '301 không được mang header Location nên trình duyệt phải tự tìm đích'], ['Eight clicks went to an expired link', 'Tám lượt bấm vào link đã hết hạn']],
    ['301 means "moved for ever", so a browser may skip the detour. 302 keeps the server in the middle; then all 10 clicks were counted, and the owner can still change the target.', '301 nghĩa là "dời vĩnh viễn" nên trình duyệt được phép đi thẳng. 302 giữ máy chủ ở giữa; khi đó đếm đủ 10 lượt, và chủ link vẫn đổi được đích.']),
  mcq('Short codes are random with 7 characters. How do you make sure that two links never share a code, with several instances running?',
    'Mã rút gọn sinh ngẫu nhiên 7 ký tự. Khi chạy nhiều instance, làm sao chắc chắn hai link không trùng mã?',
    [['A unique constraint in the database, and a new code after a collision', 'Ràng buộc duy nhất trong cơ sở dữ liệu, trùng thì sinh mã mới'], ['A check in the code whether the short code exists, before the insert', 'Code kiểm mã đã có chưa trước khi chèn'], ['A list of all used codes in the memory of each instance', 'Mỗi instance giữ danh sách mã đã dùng trong bộ nhớ'], ['Hashing the URL instead of choosing at random', 'Băm URL thay cho chọn ngẫu nhiên']],
    ['Between a check and an insert another instance can take the code. Hashing collides just as often. Only the database sees all writers.', 'Giữa lúc kiểm và lúc chèn, instance khác có thể lấy mất mã. Băm cũng va chạm nhiều như thế. Chỉ cơ sở dữ liệu thấy được mọi bên ghi.']),
  mcq('The official page has 100,000 followers, a normal account 150. The feed copies each post into the timeline of every follower. Where does this hurt, and what is the usual answer?',
    'Trang chính thức có 100.000 người theo dõi, tài khoản thường có 150. Feed chép mỗi bài vào dòng thời gian của từng người theo dõi. Chỗ nào đau, và cách làm thường gặp là gì?',
    [['One post of the big page causes 100,000 writes; its posts are fetched at read time', 'Một bài của trang lớn gây 100.000 lượt ghi; bài của trang đó thì lấy lúc đọc'], ['Reading the feed needs 100,000 queries for each student; the number of followers is limited to 1,000', 'Mỗi sinh viên đọc feed cần 100.000 truy vấn; vì thế phải giới hạn mỗi trang còn 1.000 người theo dõi'], ['The timeline has no order; posts are sorted in the app', 'Dòng thời gian không có thứ tự; app tự sắp bài'], ['The big page cannot delete posts; it gets its own database', 'Trang lớn không xoá được bài; cấp cho nó cơ sở dữ liệu riêng']],
    ['The hybrid design pushes for normal accounts and pulls for the few big ones, with the threshold stated as a number. Reads needed 4 commands instead of 1.', 'Thiết kế lai: đẩy với tài khoản thường, kéo với vài trang lớn, và nói rõ ngưỡng bằng con số. Mỗi lần đọc tốn 4 lệnh thay vì 1.']),
  mcq('One phone has a clock that is 2 minutes slow. In which order should a chat show the messages?', 'Một điện thoại có đồng hồ chậm 2 phút. Chat nên hiện tin nhắn theo thứ tự nào?',
    [['By the sequence number the server gives in each conversation', 'Theo số thứ tự máy chủ cấp trong từng cuộc trò chuyện'], ['By the time the sending phone writes into the message', 'Theo giờ điện thoại gửi ghi vào tin nhắn'], ['By the order in which each phone receives them', 'Theo thứ tự mỗi điện thoại nhận được'], ['By the id of the user who wrote them', 'Theo id của người viết']],
    ['With client time the slow phone put 200 of 200 messages out of place. A number per conversation gives both devices the same order and shows gaps to fill.', 'Dùng giờ của client thì chiếc máy chậm làm sai chỗ 200 trên 200 tin. Số thứ tự theo cuộc trò chuyện cho hai máy cùng một thứ tự và lộ ra chỗ còn thiếu để bù.']),
  mcq('50 people press "Book" for the same slot at the same moment. "Check whether it is free, then insert" gave 50 bookings. Which TWO gave exactly one? (Choose TWO.)',
    '50 người bấm "Đặt" cùng một khung giờ cùng lúc. "Kiểm còn trống rồi chèn" cho ra 50 lượt đặt. HAI cách nào cho đúng một? (Chọn HAI.)',
    [['An exclusion constraint on lab and time range', 'Ràng buộc loại trừ trên phòng và khoảng thời gian'], [`Locking the row of the lab with ${c('FOR UPDATE')} before the check`, `Khoá hàng của phòng bằng ${c('FOR UPDATE')} trước khi kiểm`], ['A shorter time between the check and the insert', 'Rút ngắn thời gian giữa kiểm và chèn'], ['A second check directly after the insert', 'Kiểm lại lần nữa ngay sau khi chèn']],
    ['Both make the attempts line up, in the database, for every instance. A shorter gap makes the bug rarer and harder to find.', 'Cả hai buộc các lượt phải xếp hàng, ngay trong cơ sở dữ liệu, với mọi instance. Khoảng hở ngắn hơn chỉ làm lỗi hiếm hơn và khó tìm hơn.'], 2),
  // ── Chương 12 ──
  mcq('LabFlow moves from memory to PostgreSQL and Redis. Which rule does the course follow when it decides what goes where?',
    'LabFlow chuyển từ bộ nhớ sang PostgreSQL và Redis. Khoá học theo luật nào để quyết định cái gì nằm ở đâu?',
    [['The truth in PostgreSQL, short-lived shared state in Redis', 'Dữ liệu gốc ở PostgreSQL, trạng thái dùng chung sống ngắn ở Redis'], ['Everything in Redis because it is faster, and a nightly copy in PostgreSQL', 'Mọi thứ ở Redis vì nó nhanh hơn, mỗi đêm chép một bản sang PostgreSQL'], ['Lists in Redis, single items in PostgreSQL', 'Danh sách ở Redis, từng mục ở PostgreSQL'], ['Writes in PostgreSQL, all reads from Redis', 'Ghi ở PostgreSQL, mọi lần đọc từ Redis']],
    ['Bookings must survive a restart and obey constraints. Limits, tickets and cache entries may be lost without losing a fact.', 'Lượt đặt phải sống qua khởi động lại và tuân theo ràng buộc. Giới hạn, vé, mục cache mất đi thì không mất sự thật nào.']),
  mcq('A migration that has already run in production contains a mistake. What does the runner of the lesson expect you to do?',
    'Một migration đã chạy trên production có chỗ sai. Bộ chạy trong bài học muốn bạn làm gì?',
    [['Write a new migration that repairs it', 'Viết migration mới để sửa'], ['Edit the file and run all migrations again', 'Sửa tệp rồi chạy lại mọi migration'], ['Delete the file and its checksum', 'Xoá tệp và checksum của nó'], ['Change the table by hand and leave the file', 'Sửa bảng bằng tay và để yên tệp']],
    ['An applied file is history; its checksum is recorded, and an edited one is refused. Otherwise two machines with the same files could have different schemas.', 'Tệp đã chạy là lịch sử; checksum của nó đã được ghi, sửa đi là bị từ chối. Nếu không, hai máy cùng bộ tệp lại có hai lược đồ khác nhau.']),
  mcq(`${c('CREATE INDEX')} on a table with one million rows made a booking wait more than 3 seconds. What did the lesson use instead?`,
    `${c('CREATE INDEX')} trên bảng một triệu hàng làm một lượt đặt phải chờ hơn 3 giây. Bài học dùng gì thay thế?`,
    [[c('CREATE INDEX CONCURRENTLY'), c('CREATE INDEX CONCURRENTLY')], [c('CREATE UNIQUE INDEX'), c('CREATE UNIQUE INDEX')], [c('CREATE INDEX IF NOT EXISTS'), c('CREATE INDEX IF NOT EXISTS')], [c('LOCK TABLE'), c('LOCK TABLE')]],
    ['The plain form blocks writes until the index is finished. The concurrent form takes longer and lets inserts pass; the measured insert took 1 ms.', 'Dạng thường chặn ghi cho tới khi index xong. Dạng concurrently lâu hơn nhưng để lệnh chèn đi qua; lượt chèn đo được mất 1 ms.']),
  mcq('The e-mail provider is down. With the e-mail inside the request, 5 bookings were saved and all 5 answered 500. What is wrong with that answer?',
    'Nhà cung cấp email bị hỏng. Khi gửi email ngay trong request, 5 lượt đặt được lưu mà cả 5 đều trả 500. Câu trả lời đó sai ở đâu?',
    [['It says "failed" about a booking that exists, so the user books again', 'Nó báo "hỏng" cho lượt đặt có thật, nên người dùng đặt lại'], ['It must be 400, because the student entered an e-mail address that does not work', 'Phải là 400, vì sinh viên đã nhập một địa chỉ email không dùng được'], ['It hides the address of the provider', 'Nó che mất địa chỉ của nhà cung cấp'], ['It arrives too quickly', 'Nó tới quá nhanh']],
    ['The booking is the promise, the e-mail is a side effect. Through the outbox and a queue all five answered 201, and the mails arrived after the outage.', 'Lượt đặt là lời hứa, email là việc phụ. Đi qua outbox và hàng đợi thì cả năm trả 201, còn email tới sau khi hết sự cố.']),
  mcq('A container receives SIGTERM during a deployment. Which sequence loses no request?', 'Container nhận SIGTERM giữa lúc triển khai. Trình tự nào không làm mất request nào?',
    [[`${c('/ready')} answers 503, no new connections, running requests finish, then exit`, `${c('/ready')} trả 503, thôi nhận kết nối mới, làm xong request đang chạy, rồi thoát`], ['Exit at once; the load balancer repeats every request', 'Thoát ngay; bộ cân bằng tải gửi lại mọi request'], ['Close the connections to the database first, then finish the running requests, then answer 503 and exit', 'Đóng kết nối cơ sở dữ liệu trước, rồi làm xong request đang chạy, sau đó mới trả 503 và thoát'], ['Ignore the signal until all users are logged out', 'Lờ tín hiệu đi cho tới khi mọi người đăng xuất']],
    ['First the traffic has to stop, then the work, and the connections of the database last. A balancer must not repeat a POST on its own.', 'Trước hết phải ngừng dòng việc mới, rồi xong việc đang làm, kết nối cơ sở dữ liệu đóng sau cùng. Bộ cân bằng tải không được tự gửi lại một POST.']),
];

const Q25 = codeQ({
  id: 'PT3-25', points: 4,
  en: `<p><b>Question 25. Receive a webhook safely.</b> The sender signs ${c('id + "." + timestamp + "." + rawBody')} with HMAC-SHA256 and sends the base64 text as ${c('webhook-signature: v1,<base64>')}. The header may hold several signatures separated by spaces (while a secret is being changed); one valid signature is enough. Write ${c('receive(headers, raw)')}, which returns a status code:</p><ol>
<li>a header ${c('webhook-id')}, ${c('webhook-timestamp')} or ${c('webhook-signature')} is missing: 400;</li>
<li>the timestamp (seconds) is not a whole number or is more than 300 seconds away from ${c('clock.s')}, in either direction: 401;</li>
<li>no valid signature: 401. Compare with ${c('timingSafeEqual')}; a signature of another length must not throw;</li>
<li>an id that was already handled: 200, nothing changes;</li>
<li>otherwise apply the event with ${c('applyEvent')}, then remember the id: 202. When applying fails, let the error out: the id is not remembered, so the sender may try again. A signed body that is not JSON counts as such a failure: do not catch the error.</li></ol>
<p>${c('applyEvent(event)')} is yours, too. ${c('event')} has ${c('booking')}, ${c('version')} and ${c('status')}. Messages may arrive in the wrong order: keep in ${c('STATE')}, for each booking, ${c('{ version, status }')} of the highest version seen.</p>`,
  vi: `<p><b>Câu 25. Nhận webhook cho an toàn.</b> Bên gửi ký ${c('id + "." + timestamp + "." + rawBody')} bằng HMAC-SHA256 và gửi chuỗi base64 trong ${c('webhook-signature: v1,<base64>')}. Header có thể chứa nhiều chữ ký cách nhau bằng dấu cách (lúc đang đổi bí mật); một chữ ký đúng là đủ. Viết ${c('receive(headers, raw)')}, trả về mã trạng thái:</p><ol>
<li>thiếu header ${c('webhook-id')}, ${c('webhook-timestamp')} hoặc ${c('webhook-signature')}: 400;</li>
<li>timestamp (giây) không phải số nguyên hoặc lệch quá 300 giây so với ${c('clock.s')}, theo cả hai phía: 401;</li>
<li>không có chữ ký đúng: 401. So bằng ${c('timingSafeEqual')}; chữ ký có độ dài khác không được làm hàm ném lỗi;</li>
<li>id đã xử lý rồi: 200, không đổi gì;</li>
<li>còn lại thì áp dụng sự kiện bằng ${c('applyEvent')}, rồi nhớ id: 202. Áp dụng thất bại thì để lỗi bay ra: id không được nhớ, nên bên gửi được thử lại. Body đã ký đúng mà không phải JSON cũng là một thất bại như thế: đừng bắt lỗi đó.</li></ol>
<p>${c('applyEvent(event)')} cũng do bạn viết. ${c('event')} có ${c('booking')}, ${c('version')} và ${c('status')}. Tin có thể tới sai thứ tự: trong ${c('STATE')}, giữ cho mỗi lượt đặt ${c('{ version, status }')} của version cao nhất đã thấy.</p>`,
  cho: String.raw`
'use strict';
const crypto = require('node:crypto');
const DEMO_KEY = 'demo key of the exam, not a real one';
const clock = { s: 1_800_000_000 };
const STATE = {};
const mac = (id, ts, raw, key = DEMO_KEY) => crypto.createHmac('sha256', key).update(id + '.' + ts + '.' + raw).digest('base64');
`,
  viet: String.raw`
function applyEvent(event) {
  // TODO
}

function receive(headers, raw) {
  // TODO
  return 501;
}
`,
  chay: String.raw`
const msg = (id, event, over = {}) => {
  const raw = over.raw || JSON.stringify(event);
  const ts = String(over.ts === undefined ? clock.s : over.ts);
  return [{ 'webhook-id': id, 'webhook-timestamp': ts, 'webhook-signature': over.sig || 'v1,' + mac(id, ts, raw), ...over.headers }, over.sent || raw];
};
const go = (label, m) => { let r; try { r = receive(...m); } catch (e) { r = 'threw ' + e.name; } console.log(label.padEnd(34) + r + '  ' + JSON.stringify(STATE)); };
const pending = { booking: 'bk_1', version: 1, status: 'PENDING' };
const cancelled = { booking: 'bk_1', version: 3, status: 'CANCELLED' };
go('cancelled arrives first', msg('m3', cancelled));
go('created arrives late', msg('m1', pending));
go('m1 again', msg('m1', pending));
go('body changed on the way', msg('m4', pending, { sent: '{"booking":"bk_1","version":9,"status":"FREE"}' }));
go('spaces in the JSON are fine', msg('m5', null, { raw: '{"booking": "bk_2", "version": 1, "status": "PENDING"}' }));
go('no signature header', msg('m6', pending, { headers: { 'webhook-signature': undefined } }));
go('short signature', msg('m7', pending, { sig: 'v1,abc' }));
go('unknown scheme', msg('m8', pending, { sig: 'v2,' + mac('m8', String(clock.s), JSON.stringify(pending)) }));
go('old and new secret', msg('m9', { booking: 'bk_3', version: 1, status: 'PENDING' }, { sig: 'v1,' + mac('m9', String(clock.s), JSON.stringify({ booking: 'bk_3', version: 1, status: 'PENDING' }), 'the next key') + ' v1,' + mac('m9', String(clock.s), JSON.stringify({ booking: 'bk_3', version: 1, status: 'PENDING' })) }));
go('300 s old', msg('m10', { booking: 'bk_4', version: 1, status: 'PENDING' }, { ts: clock.s - 300 }));
go('301 s old', msg('m11', pending, { ts: clock.s - 301 }));
go('301 s in the future', msg('m12', pending, { ts: clock.s + 301 }));
go('timestamp is a word', msg('m13', pending, { ts: 'soon' }));
go('body is not JSON', msg('m14', null, { raw: '{"booking":' }));
go('the sender tries it again', msg('m14', null, { raw: '{"booking":' }));
go('refused id may come back', msg('m11', { booking: 'bk_5', version: 1, status: 'PENDING' }));
`,
  giai: String.raw`
const handled = new Set();

function applyEvent(event) {
  const old = STATE[event.booking];
  if (!old || event.version > old.version) STATE[event.booking] = { version: event.version, status: event.status };
}

function validSignature(header, expected) {
  const want = Buffer.from(expected);
  return header.split(' ').some((part) => {
    if (!part.startsWith('v1,')) return false;
    const got = Buffer.from(part.slice(3));
    return got.length === want.length && crypto.timingSafeEqual(got, want);
  });
}

function receive(headers, raw) {
  const id = headers['webhook-id'];
  const ts = headers['webhook-timestamp'];
  const signature = headers['webhook-signature'];
  if (!id || !ts || !signature) return 400;
  if (!/^\d+$/.test(ts) || Math.abs(clock.s - Number(ts)) > 300) return 401;
  if (!validSignature(signature, mac(id, ts, raw))) return 401;   // the raw text, before any parsing
  if (handled.has(id)) return 200;
  applyEvent(JSON.parse(raw));      // first the effect ...
  handled.add(id);                  // ... then the mark: a failure before this line may be repeated
  return 202;
}
`,
  rubric: RUBRIC_API,
  sai: [
    ['ký lại JSON đã đọc', 'mac(id, ts, raw)', 'mac(id, ts, JSON.stringify(JSON.parse(raw)))'],
    ['tin đến sau thắng', '!old || event.version > old.version', 'true'],
    ['không kiểm độ dài', 'got.length === want.length && ', ''],
    ['chỉ chặn tin cũ', 'Math.abs(clock.s - Number(ts)) > 300', 'clock.s - Number(ts) > 300'],
    ['nhớ id trước khi kiểm', "if (!/^\\d+$/.test(ts)", "handled.add(id + '?'); if (handled.has(id)) return 200; handled.add(id); if (!/^\\d+$/.test(ts)"],
    ['nhớ id trước khi áp dụng', "applyEvent(JSON.parse(raw));      // first the effect ...\n  handled.add(id); ", "handled.add(id);\n  applyEvent(JSON.parse(raw)); "],
    ['chỉ đọc chữ ký đầu', "header.split(' ').some(", "header.split(' ').slice(0, 1).some("],
  ],
  dung: [
    ['so chữ ký dạng byte base64', 'const got = Buffer.from(part.slice(3));', 'const got = Buffer.from(Buffer.from(part.slice(3), "base64").toString("base64"));'],
    ['đọc JSON trước, áp dụng sau', 'applyEvent(JSON.parse(raw)); ', 'const event = JSON.parse(raw);\n  applyEvent(event); '],
  ],
});

const Q26 = codeQ({
  id: 'PT3-26', points: 4,
  en: `<p><b>Question 26. A long report as a job.</b> The block above gives you the clock and ${c('nextId()')}; the owner check is yours. Write four functions; each returns ${c('{ status, … }')}.</p><ul>
<li>${c('start(userId, key)')}: 202 with ${c('location: "/jobs/<id>"')}. The same user with the same key gets the same job, and no second one is created. A new job has the state ${c('QUEUED')}.</li>
<li>${c('work(id, percent)')} is called by the worker: ${c('percent')} below 100 gives ${c('RUNNING')}, 100 gives ${c('DONE')} and remembers ${c('clock.min')}. A job that is ${c('CANCELLED')} or ${c('DONE')} no longer changes. It returns the state (text).</li>
<li>${c('read(userId, id, part)')}: a missing job or the job of another user: 404. ${c('part')} is ${c('"job"')}: 200 with ${c('state')} and ${c('progress')}. ${c('part')} is ${c('"result"')}: 409 ${c('NOT_READY')} before it is done or when it was cancelled, 200 with ${c('file: "<id>.csv"')} for 60 minutes after the end, from then on 410 ${c('EXPIRED')}.</li>
<li>${c('cancel(userId, id)')}: 404 as above; 409 ${c('ALREADY_DONE')} when it is finished; otherwise 202 with the ${c('state')}, also when it is cancelled a second time.</li></ul><p>Every refusal is ${c('{ status, code }')}, the 404 with ${c('NOT_FOUND')}. Return the members in the order in which they are named here.</p>`,
  vi: `<p><b>Câu 26. Báo cáo dài thành một công việc.</b> Khối ở trên cho sẵn đồng hồ và ${c('nextId()')}; phần kiểm chủ sở hữu do bạn viết. Viết bốn hàm; hàm nào cũng trả ${c('{ status, … }')}.</p><ul>
<li>${c('start(userId, key)')}: 202 kèm ${c('location: "/jobs/<id>"')}. Cùng người dùng cùng key thì nhận đúng công việc cũ, không tạo cái thứ hai. Công việc mới có trạng thái ${c('QUEUED')}.</li>
<li>${c('work(id, percent)')} do worker gọi: ${c('percent')} dưới 100 cho ${c('RUNNING')}, 100 cho ${c('DONE')} và ghi nhớ ${c('clock.min')}. Công việc đã ${c('CANCELLED')} hoặc ${c('DONE')} thì không đổi nữa. Hàm trả về trạng thái (chữ).</li>
<li>${c('read(userId, id, part)')}: không có công việc, hoặc là của người khác: 404. ${c('part')} là ${c('"job"')}: 200 kèm ${c('state')} và ${c('progress')}. ${c('part')} là ${c('"result"')}: 409 ${c('NOT_READY')} khi chưa xong hoặc đã huỷ, 200 kèm ${c('file: "<id>.csv"')} trong 60 phút sau khi xong, từ đó trở đi 410 ${c('EXPIRED')}.</li>
<li>${c('cancel(userId, id)')}: 404 như trên; 409 ${c('ALREADY_DONE')} khi đã xong; còn lại 202 kèm ${c('state')}, kể cả khi huỷ lần thứ hai.</li></ul><p>Mọi lời từ chối là ${c('{ status, code }')}, riêng 404 mang ${c('NOT_FOUND')}. Trả các trường theo đúng thứ tự được nêu ở đây.</p>`,
  cho: String.raw`
'use strict';
const clock = { min: 0 };
let n = 0;
const nextId = () => 'job_' + (++n);
`,
  viet: String.raw`
function start(userId, key) {
  // TODO
  return { status: 202, location: '/jobs/' + nextId() };
}

function work(id, percent) {
  // TODO
  return 'QUEUED';
}

function read(userId, id, part) {
  // TODO
  return { status: 501 };
}

function cancel(userId, id) {
  // TODO
  return { status: 501 };
}
`,
  chay: String.raw`
const p = (label, v) => console.log(label.padEnd(32) + (typeof v === 'string' ? v : JSON.stringify(v)));
p('start', start('u_an', 'k1'));
p('second click', start('u_an', 'k1'));
p('same key, another user', start('u_bin', 'k1'));
p('read job', read('u_an', 'job_1', 'job'));
p('result too early', read('u_an', 'job_1', 'result'));
p('worker 40', work('job_1', 40));
p('read job', read('u_an', 'job_1', 'job'));
p('Bin reads the job of An', read('u_bin', 'job_1', 'job'));
p('Bin cancels it', cancel('u_bin', 'job_1'));
p('unknown job', read('u_an', 'job_99', 'result'));
clock.min = 10;
p('worker 100', work('job_1', 100));
p('worker reports again', work('job_1', 70));
p('result', read('u_an', 'job_1', 'result'));
p('cancel after the end', cancel('u_an', 'job_1'));
clock.min = 69;
p('59 minutes later', read('u_an', 'job_1', 'result'));
clock.min = 70;
p('60 minutes later', read('u_an', 'job_1', 'result'));
p('the job itself is still there', read('u_an', 'job_1', 'job'));
p('Bin cancels his own', cancel('u_bin', 'job_2'));
p('twice', cancel('u_bin', 'job_2'));
p('worker did not know yet', work('job_2', 100));
p('its result', read('u_bin', 'job_2', 'result'));
`,
  giai: String.raw`
const jobs = new Map();
const keys = new Map();
const mine = (userId, id) => { const job = jobs.get(id); return job && job.userId === userId ? job : null; };

function start(userId, key) {
  const slot = userId + '|' + key;
  if (!keys.has(slot)) {
    const id = nextId();
    jobs.set(id, { id, userId, state: 'QUEUED', progress: 0, doneAt: null });
    keys.set(slot, id);
  }
  return { status: 202, location: '/jobs/' + keys.get(slot) };
}

function work(id, percent) {
  const job = jobs.get(id);
  if (job.state === 'CANCELLED' || job.state === 'DONE') return job.state;
  job.progress = percent;
  job.state = percent >= 100 ? 'DONE' : 'RUNNING';
  if (job.state === 'DONE') job.doneAt = clock.min;
  return job.state;
}

function read(userId, id, part) {
  const job = mine(userId, id);
  if (!job) return { status: 404, code: 'NOT_FOUND' };        // the same for "missing" and "not yours"
  if (part === 'job') return { status: 200, state: job.state, progress: job.progress };
  if (job.state !== 'DONE') return { status: 409, code: 'NOT_READY' };
  if (clock.min - job.doneAt >= 60) return { status: 410, code: 'EXPIRED' };
  return { status: 200, file: job.id + '.csv' };
}

function cancel(userId, id) {
  const job = mine(userId, id);
  if (!job) return { status: 404, code: 'NOT_FOUND' };
  if (job.state === 'DONE') return { status: 409, code: 'ALREADY_DONE' };
  job.state = 'CANCELLED';
  return { status: 202, state: job.state };
}
`,
  rubric: RUBRIC_API,
  sai: [
    ['bấm lần hai tạo việc mới', 'if (!keys.has(slot))', 'if (true)'],
    ['403 cho việc của người khác', "if (!job) return { status: 404, code: 'NOT_FOUND' };        // the same", "if (!job) return { status: jobs.has(id) ? 403 : 404, code: 'NOT_FOUND' };        // the same"],
    ['biên 60 phút', '>= 60', '> 60'],
    ['worker hồi sinh việc đã huỷ', "job.state === 'CANCELLED' || job.state === 'DONE'", "job.state === 'DONE'"],
    ['tiến độ lùi sau khi xong', "job.state === 'CANCELLED' || job.state === 'DONE'", "job.state === 'CANCELLED'"],
  ],
  dung: [
    ['khoá là JSON', "userId + '|' + key", 'JSON.stringify([userId, key])'],
    ['hạn viết ngược', 'clock.min - job.doneAt >= 60', '!(clock.min < job.doneAt + 60)'],
  ],
});

export default {
  course: { slug: 'api-design' },
  exams: [{
    kind: 'FE', code: 'PT3', source: 'SAMPLE', sortOrder: 3,
    title: B('Progress Test 3: Chapters 9 to 12 (data at scale, async, interview, capstone)', 'Kiểm tra tiến độ 3: Chương 9 tới 12 (dữ liệu lớn, bất đồng bộ, phỏng vấn, dự án cuối khoá)'),
    description: B('The last part of the course: caches that do not leak, reads after writes, jobs, events and webhooks, the design interview, and moving LabFlow to PostgreSQL and Redis. 24 multiple-choice questions and 2 coding questions.', 'Phần cuối của khoá: cache không làm lộ dữ liệu, đọc sau khi ghi, công việc nền, sự kiện và webhook, phỏng vấn thiết kế, và đưa LabFlow lên PostgreSQL cùng Redis. 24 câu trắc nghiệm và 2 câu lập trình.'),
    durationMinutes: 75, totalPoints: 10, passMark: 5, shuffleQuestions: false, shuffleOptions: false, isPublished: true,
    instructions: ptInstructions(3, 'Chapters 9 to 12', 'Chương 9 tới 12'),
    questions: xep([...CAU, Q25, Q26]),
  }],
};
