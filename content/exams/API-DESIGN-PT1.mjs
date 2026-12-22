/**
 * API & System Design — Progress Test 1 (Mục 0 → Chương 4): 24 trắc nghiệm + 2 câu lập trình. Đạt 5,0.
 * Đề tự soạn từ content/courses/api-design/s00…s04; mọi con số (78 ms trang sâu, 31 KB → 10,8 KB…) là số đo của bài học.
 * Đáp án đúng viết ĐẦU TIÊN, `xep()` xáo theo nội dung. Câu lập trình: node content/exams/_lib/api-design-dung.mjs
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/API-DESIGN-PT1.mjs --apply
 */
import { B, c, code, mcq, xep, codeQ, RUBRIC_API, ptInstructions } from './_lib/api-design-exam-kit.mjs';

const CAU = [
  // ── Mục 0 ──
  mcq('LabFlow has one Android app in the store. Which change to the API can you make <b>without</b> asking whether that app still works?',
    'LabFlow có một app Android trên cửa hàng. Bạn được làm thay đổi nào ở API mà <b>không</b> cần hỏi app đó còn chạy không?',
    [['Move the booking code from one file to another and rename the functions', 'Dời code đặt phòng sang tệp khác và đổi tên các hàm'], [`Rename the field ${c('labId')} to ${c('roomId')} in the answer`, `Đổi tên trường ${c('labId')} thành ${c('roomId')} trong câu trả lời`], ['Return dates as numbers instead of text', 'Trả ngày giờ dạng số thay vì dạng chữ'], ['Make the new field purpose mandatory in every booking request from today on', 'Từ hôm nay bắt buộc có thêm trường mục đích trong mọi request đặt phòng']],
    ['Clients see the endpoint and its messages; the code behind it is yours to change. The other three alter what the app sends or reads, which is the contract.', 'Client thấy endpoint và các thông điệp; phần code phía sau là của bạn, đổi thoải mái. Ba thay đổi kia đụng vào thứ app gửi hoặc đọc, tức là hợp đồng.']),
  mcq(`You read an exchange with ${c('curl -v')}. One line starts with ${c('>')}, another with ${c('<')}. What do they show?`,
    `Bạn đọc một lượt trao đổi bằng ${c('curl -v')}. Có dòng bắt đầu bằng ${c('>')}, có dòng bắt đầu bằng ${c('<')}. Chúng cho thấy gì?`,
    [['What curl sent, and what the server answered', 'Thứ curl đã gửi, và thứ máy chủ trả lời'], ['The headers, and the body of the same response', 'Header, và body của cùng một response'], ['Lines that are correct, and lines with an error', 'Dòng đúng, và dòng có lỗi'], ['HTTP/1.1 lines, and HTTP/2 lines', 'Dòng HTTP/1.1, và dòng HTTP/2']],
    ['-v prints both directions; that is why it is the first tool when a server says it received something else than you meant. -i only adds the response headers.', '-v in cả hai chiều; vì thế nó là công cụ đầu tiên khi máy chủ nói nó nhận thứ khác với ý bạn. -i chỉ thêm header của response.']),
  mcq(`A student sends JSON with curl but without ${c('Content-Type: application/json')}. Express answers that every field is missing. Why?`,
    `Một sinh viên gửi JSON bằng curl nhưng thiếu ${c('Content-Type: application/json')}. Express trả lời là thiếu mọi trường. Vì sao?`,
    [['The JSON parser skips a body that is not declared as JSON', 'Bộ đọc JSON bỏ qua body không được khai là JSON'], ['curl removes the body on its own when a header is missing from the call', 'curl tự bỏ luôn body khi lời gọi thiếu một header'], ['HTTP forbids a body without this header', 'HTTP cấm gửi body khi thiếu header này'], ['The server converts the JSON to a query string', 'Máy chủ đổi JSON thành query string']],
    ['The bytes arrive, but curl declares them as a form, so the JSON parser leaves them alone and the handler sees no fields. The flag --json sets the right header for you.', 'Các byte vẫn tới, nhưng curl khai chúng là dữ liệu biểu mẫu, nên bộ đọc JSON bỏ qua và handler không thấy trường nào. Cờ --json đặt đúng header giúp bạn.']),
  mcq(`Why does LabFlow answer ${c('{ "data": [ … ] }')} and not a bare array ${c('[ … ]')}?`,
    `Vì sao LabFlow trả ${c('{ "data": [ … ] }')} chứ không trả mảng trần ${c('[ … ]')}?`,
    [['Paging information can be added later next to the list', 'Sau này thêm được thông tin phân trang bên cạnh danh sách'], ['A JSON document must start with an object', 'Tài liệu JSON bắt buộc bắt đầu bằng object'], ['Arrays cannot be compressed with gzip', 'Mảng không nén được bằng gzip'], ['Browsers refuse to read a bare array that comes from another origin', 'Trình duyệt không cho đọc một mảng trần đến từ origin khác']],
    ['Adding a member next to data does not disturb old clients. Turning a bare array into an object one year later breaks every one of them.', 'Thêm một trường cạnh data không ảnh hưởng client cũ. Một năm sau mới đổi mảng trần thành object thì hỏng hết mọi client.']),
  // ── Chương 1 ──
  mcq('Which set of URLs follows the resource rules of Chapter 1?', 'Bộ URL nào theo đúng luật tài nguyên của Chương 1?',
    [[`${c('GET /labs')}, ${c('GET /labs/lab_1')}, ${c('GET /labs/lab_1/bookings')}`, `${c('GET /labs')}, ${c('GET /labs/lab_1')}, ${c('GET /labs/lab_1/bookings')}`], [`${c('GET /getLabs')}, ${c('GET /getLab?id=lab_1')}, ${c('GET /labBookings')}`, `${c('GET /getLabs')}, ${c('GET /getLab?id=lab_1')}, ${c('GET /labBookings')}`], [`${c('GET /lab')}, ${c('GET /lab/lab_1')}, ${c('POST /lab/lab_1/listBookings')}`, `${c('GET /lab')}, ${c('GET /lab/lab_1')}, ${c('POST /lab/lab_1/listBookings')}`], [`${c('GET /Labs')}, ${c('GET /Labs/lab_1')}, ${c('GET /floors/2/labs/lab_1/days/1/bookings')}`, `${c('GET /Labs')}, ${c('GET /Labs/lab_1')}, ${c('GET /floors/2/labs/lab_1/days/1/bookings')}`]],
    ['Plural lowercase nouns, the id in the path, one level of nesting. The verb is the HTTP method, so it does not belong in the URL.', 'Danh từ số nhiều viết thường, id nằm trong đường dẫn, lồng một tầng. Động từ là phương thức HTTP nên không đặt trong URL.']),
  mcq(`A booking may be cancelled only by its owner, only once, and a note is recorded. How does the course model this?`,
    `Một lượt đặt chỉ được huỷ bởi chủ của nó, chỉ một lần, và có ghi chú kèm theo. Khoá học mô hình hoá việc này thế nào?`,
    [[c('POST /bookings/bk_1/cancel'), c('POST /bookings/bk_1/cancel')], [c('DELETE /bookings/bk_1'), c('DELETE /bookings/bk_1')], [c('GET /bookings/bk_1/cancel'), c('GET /bookings/bk_1/cancel')], [c('POST /cancelBooking?id=bk_1'), c('POST /cancelBooking?id=bk_1')]],
    ['A state change with its own rules becomes an explicit action below the resource. The booking still exists afterwards, so DELETE would promise too much, and GET must never change state.', 'Thay đổi trạng thái có luật riêng thì thành một hành động nằm dưới tài nguyên. Sau đó lượt đặt vẫn tồn tại nên DELETE hứa quá lời, còn GET không bao giờ được đổi trạng thái.']),
  mcq(`The connection breaks before the client sees the answer. Which request may it send again <b>without</b> any extra protection?`,
    `Kết nối đứt trước khi client thấy câu trả lời. Nó được gửi lại request nào mà <b>không</b> cần biện pháp bảo vệ nào thêm?`,
    [[c('PUT /me/following/clb_robot'), c('PUT /me/following/clb_robot')], [c('POST /bookings'), c('POST /bookings')], [c('POST /payments'), c('POST /payments')], [c('POST /messages'), c('POST /messages')]],
    ['PUT is idempotent: following twice leaves you following once. Each POST may already have created something, so a blind repeat can create it twice.', 'PUT là idempotent: theo dõi hai lần vẫn là đang theo dõi. Mỗi POST có thể đã tạo ra thứ gì đó rồi nên gửi lại mù quáng là tạo hai lần.']),
  mcq(`${c('DELETE /notes/n_1')} answers 204. The same request again answers 404. Is DELETE still idempotent?`,
    `${c('DELETE /notes/n_1')} trả 204. Gửi lại đúng request đó thì trả 404. DELETE có còn là idempotent không?`,
    [['Yes: idempotent speaks about the state on the server, not about the status code', 'Có: idempotent nói về trạng thái trên máy chủ, không nói về mã trả lời'], ['No: the two answers are different, so it is not', 'Không: hai câu trả lời khác nhau nên không phải'], ['Yes, but only if the server is changed so that the second answer is a 204 as well', 'Có, nhưng chỉ khi sửa máy chủ để câu trả lời thứ hai cũng là 204'], ['No: only GET and HEAD can be idempotent', 'Không: chỉ GET và HEAD mới có thể là idempotent']],
    ['After one call or five calls the note is gone; that is the promise. The client can treat the 404 as "already done".', 'Gọi một lần hay năm lần thì ghi chú cũng đã mất; lời hứa là thế. Client có thể hiểu 404 là "đã xong từ trước".']),
  mcq(`A client sends ${c('PATCH /labs/lab_1')} with ${c('{ "note": null }')} as JSON Merge Patch. What does it ask for?`,
    `Client gửi ${c('PATCH /labs/lab_1')} với ${c('{ "note": null }')} theo JSON Merge Patch. Nó yêu cầu gì?`,
    [['Remove the note and keep every other field', 'Bỏ ghi chú và giữ nguyên mọi trường khác'], ['Replace the whole lab by an object with an empty note', 'Thay cả phòng lab bằng object chỉ có ghi chú rỗng'], ['Nothing, because null means "not sent"', 'Không gì cả, vì null nghĩa là "không gửi"'], ['Store the text "null" as the note', 'Lưu chữ "null" làm ghi chú']],
    ['In a merge patch a member sets a value, null removes it, and an absent member is left alone. Replacing everything is the job of PUT.', 'Trong merge patch, trường có giá trị thì được đặt, null thì bị bỏ, trường vắng mặt thì giữ nguyên. Thay toàn bộ là việc của PUT.']),
  mcq('An is logged in and books a lab for a slot that Bình already has. The JSON is valid. Which status fits?',
    'An đã đăng nhập và đặt phòng vào khung giờ Bình đã giữ. JSON hợp lệ. Mã trạng thái nào hợp?',
    [['409, the request clashes with the current state', '409, request đụng với trạng thái hiện tại'], ['400, the request cannot be read', '400, không đọc được request'], ['403, An is logged in but not allowed to do this in the lab', '403, An đã đăng nhập nhưng không được phép làm việc này'], ['422, the values make no sense', '422, các giá trị vô nghĩa']],
    ['Nothing is wrong with the request itself; ten minutes earlier it would have worked. That is what 409 says, and it tells the app to offer another slot.', 'Bản thân request không sai; mười phút trước nó đã thành công. 409 nói đúng điều đó và cho app biết nên gợi ý khung giờ khác.']),
  // ── Chương 2 ──
  mcq('Which two members of LabFlow’s problem document (RFC 9457) may a client use in its code to decide what to do? (Choose TWO.)',
    'Client được dùng hai trường nào trong tài liệu lỗi của LabFlow (RFC 9457) để quyết định trong code? (Chọn HAI.)',
    [[c('type'), c('type')], [c('code'), c('code')], [c('detail'), c('detail')], [c('title'), c('title')]],
    ['type and LabFlow’s own code name the kind of problem and stay the same. title and detail are sentences for people, they are translated and reworded. (status in the body is only a copy; read the real one from the response.)', 'type và code riêng của LabFlow gọi tên loại lỗi và không đổi. title và detail là câu cho người đọc, chúng được dịch và viết lại. (status trong body chỉ là bản chép; hãy đọc mã thật của phản hồi.)'], 2),
  mcq(`An attacker adds ${c('"role": "ADMIN"')} to the body of ${c('PATCH /me')}. What stops this most reliably?`,
    `Kẻ tấn công thêm ${c('"role": "ADMIN"')} vào body của ${c('PATCH /me')}. Thứ gì chặn chắc chắn nhất?`,
    [['A strict schema that refuses unknown members', 'Schema strict từ chối mọi trường lạ'], ['A longer access token', 'Access token dài hơn'], ['Hiding the field role in the documentation', 'Giấu trường role trong tài liệu'], ['Checking that the body is smaller than 100 KB', 'Kiểm body nhỏ hơn 100 KB']],
    ['Mass assignment works when the handler copies whatever arrives. A strict object only lets through the fields you named; a typo is reported as a bonus.', 'Mass assignment xảy ra khi handler chép mọi thứ gửi tới. Object strict chỉ cho qua các trường bạn đã đặt tên; được thêm cái lợi là gõ sai tên cũng bị báo.']),
  mcq('In which order does LabFlow check a booking request?', 'LabFlow kiểm một request đặt phòng theo thứ tự nào?',
    [['Media type and size, then shape, then business rules', 'Kiểu nội dung và kích thước, rồi hình dạng, rồi luật nghiệp vụ'], ['Business rules, then shape, then media type and size', 'Luật nghiệp vụ, rồi hình dạng, rồi kiểu nội dung và kích thước'], ['Shape, then business rules, then media type and size', 'Hình dạng, rồi luật nghiệp vụ, rồi kiểu nội dung và kích thước'], ['All at once, and the most serious error is returned', 'Tất cả cùng lúc, và trả về lỗi nặng nhất']],
    ['Cheap checks come first: 415 and 413 at the door, 400 with every field error, and only then the database is asked for 422 and 409.', 'Việc rẻ làm trước: 415 và 413 ở ngay cửa, 400 kèm mọi lỗi trường, sau đó mới hỏi tới cơ sở dữ liệu cho 422 và 409.']),
  mcq(`A list screen crashes for users without bookings: the API leaves out ${c('data')} when there is nothing. What should the answer be?`,
    `Màn danh sách bị sập với người chưa đặt phòng: API bỏ luôn ${c('data')} khi không có gì. Câu trả lời đúng là gì?`,
    [[`200 with ${c('{ "data": [] }')}`, `200 với ${c('{ "data": [] }')}`], [`200 with ${c('{ "data": null }')}`, `200 với ${c('{ "data": null }')}`], ['404 with an error document', '404 với tài liệu lỗi'], ['204 without a body', '204 không có body']],
    ['An empty list is a normal result, so the shape stays the same and the client needs no special case. 404 would claim that the list itself does not exist.', 'Danh sách rỗng là kết quả bình thường nên hình dạng giữ nguyên và client không cần xử lý riêng. 404 lại nói rằng chính danh sách không tồn tại.']),
  mcq(`The API answers in Vietnamese or English depending on ${c('Accept-Language')}. A cache in front sends English texts to Vietnamese users. What was forgotten?`,
    `API trả tiếng Việt hoặc tiếng Anh tuỳ ${c('Accept-Language')}. Cache đứng trước gửi chữ tiếng Anh cho người dùng Việt. Đã quên gì?`,
    [[c('Vary: Accept-Language'), c('Vary: Accept-Language')], [c('Content-Length'), c('Content-Length')], [c('Allow: GET, HEAD'), c('Allow: GET, HEAD')], [c('Location: /vi'), c('Location: /vi')]],
    ['Vary tells every cache that the answer depends on this request header, so it keeps one copy per language.', 'Vary báo cho mọi cache biết câu trả lời phụ thuộc header này, nên cache giữ riêng một bản cho mỗi ngôn ngữ.']),
  // ── Chương 3 ──
  mcq('Page 1 and page 2 of an offset list both contain bk_196, although nobody edited it. What happened?',
    'Trang 1 và trang 2 của danh sách phân trang offset đều có bk_196, dù không ai sửa nó. Chuyện gì đã xảy ra?',
    [['A new booking was inserted at the front between the two requests', 'Có lượt đặt mới chèn lên đầu giữa hai request'], ['The page size was larger than the maximum', 'Cỡ trang lớn hơn mức tối đa'], ['The database keeps two copies of busy rows', 'Cơ sở dữ liệu giữ hai bản của hàng hay dùng'], ['The client asked for page 1 a second time instead of asking for page 2', 'Client hỏi trang 1 thêm lần nữa thay vì hỏi trang 2']],
    ['Offset counts rows from the start. One insert shifts everything by one, so the last row of page 1 becomes the first of page 2. A deletion hides a row in the same way.', 'Offset đếm hàng từ đầu. Chèn một hàng là mọi thứ dịch một chỗ, nên hàng cuối trang 1 thành hàng đầu trang 2. Xoá thì ngược lại, làm mất một hàng.']),
  mcq('On one million rows the same 20 bookings took 0.05 ms at the first page and 78 ms at the last. With a cursor the last page took 0.064 ms. Why?',
    'Trên một triệu hàng, cùng 20 lượt đặt mất 0,05 ms ở trang đầu và 78 ms ở trang cuối. Với cursor, trang cuối mất 0,064 ms. Vì sao?',
    [['The index jumps to the position; offset has to walk past every skipped row', 'Index nhảy thẳng tới vị trí; offset phải đi qua mọi hàng bị bỏ qua'], ['The cursor keeps all pages in memory on the server', 'Cursor giữ mọi trang trong bộ nhớ máy chủ'], ['The cursor version returns fewer fields for each booking than the offset version does', 'Bản dùng cursor trả ít trường hơn cho mỗi lượt đặt so với bản dùng offset'], ['The offset version counts the total for every row', 'Bản offset đếm lại tổng cho từng hàng']],
    ['"After this value" is a range condition on the sort key, so an index that matches the order finds the start directly, at any depth.', '"Sau giá trị này" là điều kiện khoảng trên khoá sắp xếp, nên index khớp thứ tự tìm được điểm bắt đầu ngay, sâu mấy cũng vậy.']),
  mcq(`Bookings are sorted by ${c('start')} only, and many start at 09:00. Which sentence describes the risk?`,
    `Lượt đặt chỉ sắp theo ${c('start')}, và nhiều lượt cùng bắt đầu lúc 09:00. Câu nào mô tả đúng rủi ro?`,
    [['Rows with equal times may change places between two pages, so some are repeated or lost', 'Các hàng cùng giờ có thể đổi chỗ giữa hai trang nên có hàng bị lặp hoặc bị mất'], ['The database refuses to sort equal values', 'Cơ sở dữ liệu từ chối sắp các giá trị bằng nhau'], ['Only the first booking at 09:00 is ever returned, and all others with the same start stay hidden', 'Chỉ lượt đầu tiên lúc 09:00 được trả về, mọi lượt khác cùng giờ bắt đầu bị giấu đi'], ['The page size is ignored for equal values', 'Cỡ trang bị bỏ qua với các giá trị bằng nhau']],
    ['Without a unique tie-breaker the order of equal rows is not defined. LabFlow sorts by start and then id, and the cursor stores both.', 'Không có khoá phụ duy nhất thì thứ tự các hàng bằng nhau không xác định. LabFlow sắp theo start rồi tới id, và cursor lưu cả hai.']),
  mcq(`A cursor was issued for ${c('?labId=lab_1')}. The client sends it together with ${c('?labId=lab_2')}. What does LabFlow answer?`,
    `Cursor được cấp cho ${c('?labId=lab_1')}. Client gửi nó kèm ${c('?labId=lab_2')}. LabFlow trả lời gì?`,
    [['400, because the cursor belongs to another filter', '400, vì cursor thuộc về bộ lọc khác'], ['200 with the bookings of lab_1', '200 với lượt đặt của lab_1'], ['200 with the bookings of lab_2 from that position', '200 với lượt đặt của lab_2 từ vị trí đó'], ['410, because the cursor has expired', '410, vì cursor đã hết hạn']],
    ['The cursor carries a fingerprint of the filters. A refused request is a bug the developer sees today; a silently wrong page is a bug the user finds in a month.', 'Cursor mang dấu vân tay của bộ lọc. Request bị từ chối là lỗi lập trình viên thấy ngay hôm nay; trang sai âm thầm là lỗi một tháng sau người dùng mới gặp.']),
  mcq(`${c('include=lab')} on a page of 100 bookings ran 101 queries. What is the usual repair?`,
    `${c('include=lab')} trên trang 100 lượt đặt chạy 101 câu truy vấn. Cách chữa thông thường là gì?`,
    [['Collect the lab ids of the page and load them with one query', 'Gom id phòng của cả trang rồi nạp bằng một câu truy vấn'], ['Raise the number of database connections so that all 101 run in parallel', 'Tăng số kết nối cơ sở dữ liệu để cả 101 câu chạy song song'], ['Remove the maximum page size', 'Bỏ giới hạn cỡ trang'], ['Send the page gzip-compressed', 'Gửi trang đã nén gzip']],
    ['This is N+1: one query for the page and one for each row. One lookup map per page brings it to two queries, however large the page is.', 'Đây là N+1: một câu cho trang và mỗi hàng thêm một câu. Một bảng tra cho cả trang đưa về hai câu, trang to mấy cũng vậy.']),
  // ── Chương 4 ──
  mcq('Version 1.2.0 of the app is on 3,000 phones and will never be updated. Which change breaks it?',
    'Bản 1.2.0 của app nằm trên 3.000 máy và sẽ không bao giờ được cập nhật. Thay đổi nào làm nó hỏng?',
    [[`A new value ${c('WAITLISTED')} in the field ${c('status')}`, `Giá trị mới ${c('WAITLISTED')} trong trường ${c('status')}`], [`A new optional query parameter ${c('sort')}`, `Tham số query tuỳ chọn mới ${c('sort')}`], [`A new endpoint ${c('GET /v1/waitlist')}`, `Endpoint mới ${c('GET /v1/waitlist')}`], ['A faster index in the database behind the list of labs', 'Index nhanh hơn trong cơ sở dữ liệu phía sau danh sách phòng']],
    ['An app that switches over the known values meets one it has never seen; in the lesson it crashed. Things the app does not call or does not send cannot hurt it.', 'App rẽ nhánh theo các giá trị đã biết sẽ gặp một giá trị chưa từng thấy; trong bài học nó sập. Thứ app không gọi, không gửi thì không làm hỏng nó được.']),
  mcq('Where does the difference between v1 and v2 live in LabFlow?', 'Trong LabFlow, khác biệt giữa v1 và v2 nằm ở đâu?',
    [['In the input schemas and the output views; model and rules are shared', 'Ở schema đầu vào và view đầu ra; model và luật dùng chung'], ['In two databases, one for each version, which are copied into each other every night', 'Ở hai cơ sở dữ liệu, mỗi phiên bản một cái, mỗi đêm được chép sang nhau'], ['In two servers with separate business rules', 'Ở hai máy chủ có luật nghiệp vụ riêng'], ['In the names of the HTTP methods', 'Ở tên các phương thức HTTP']],
    ['Both versions show the same booking in different clothes, and a conflict in one is a conflict in the other. Two sets of rules would drift apart.', 'Hai phiên bản cho thấy cùng một lượt đặt dưới hai lớp áo, và xung đột ở bản này cũng là xung đột ở bản kia. Hai bộ luật thì sớm muộn cũng lệch nhau.']),
  mcq(`An endpoint answers with ${c('Deprecation')} and ${c('Sunset')} headers. What does that mean today?`,
    `Một endpoint trả kèm header ${c('Deprecation')} và ${c('Sunset')}. Hôm nay điều đó nghĩa là gì?`,
    [['It still works, and the date tells when it will stop', 'Nó vẫn chạy, và ngày ghi kèm cho biết khi nào nó dừng'], ['It has stopped and answers 410 from now on', 'Nó đã dừng và từ giờ trả 410'], ['It works only for clients that send the same headers', 'Nó chỉ chạy với client gửi cùng các header đó'], ['It is slower than its successor', 'Nó chậm hơn bản kế nhiệm']],
    ['Deprecated means "do not build anything new on this"; the sunset is the end. After that date LabFlow answers 410 with a link to the successor.', 'Deprecated nghĩa là "đừng xây gì mới trên cái này"; sunset mới là lúc kết thúc. Sau ngày đó LabFlow trả 410 kèm đường dẫn tới bản kế nhiệm.']),
  mcq('Before switching v1 off, which information decides whether you are ready?', 'Trước khi tắt v1, thông tin nào quyết định bạn đã sẵn sàng hay chưa?',
    [['Who still calls it, counted per client', 'Ai còn gọi nó, đếm theo từng client'], ['How many lines of code v1 has', 'v1 có bao nhiêu dòng code'], ['How many weeks v2 has been finished and online', 'v2 đã xong và chạy được bao nhiêu tuần rồi'], ['How many fields v2 has added', 'v2 đã thêm bao nhiêu trường']],
    ['The report of the lesson named Android 1.2.0 and one forgotten node script. You can talk to those people; you cannot talk to a total.', 'Báo cáo trong bài gọi đúng tên Android 1.2.0 và một script node bị bỏ quên. Bạn nói chuyện được với những người đó; còn với một con số tổng thì không.']),
];

const Q25 = codeQ({
  id: 'PT1-25', points: 4,
  en: `<p><b>Question 25. One request, one answer.</b> The block above gives you the labs, the bookings and the tokens in memory. Write ${c('handle(req)')} for ${c('POST /bookings')} only. It returns ${c('{ status, headers, body }')}; ${c('body')} of an error is always ${c('{ code }')} plus the members named below. Check in this order and stop at the first failure:</p><ol>
<li>the path is not ${c('/bookings')}: 404 ${c('NOT_FOUND')};</li>
<li>the method is not POST: 405 ${c('METHOD_NOT_ALLOWED')} with the header ${c('Allow: POST')};</li>
<li>no known token (${c('TOKENS')}): 401 ${c('UNAUTHENTICATED')} with the header ${c('WWW-Authenticate: Bearer')};</li>
<li>${c('content-type')} does not start with ${c('application/json')}: 415 ${c('UNSUPPORTED_MEDIA_TYPE')};</li>
<li>the text is not JSON or not an object: 400 ${c('BAD_JSON')};</li>
<li>shape: ${c('labId')}, ${c('start')}, ${c('end')} must be strings and no other member is allowed: 400 ${c('VALIDATION')} with ${c('fields')}, the names of all wrong members, sorted;</li>
<li>${c('end')} not after ${c('start')}: 422 ${c('END_BEFORE_START')}; the lab does not exist: 422 ${c('UNKNOWN_LAB')};</li>
<li>an overlap in the same lab: 409 ${c('BOOKING_CONFLICT')} with ${c('conflictWith')} (the id). Two bookings that touch do not overlap.</li></ol>
<p>Otherwise store the booking with ${c('nextId()')} and the user of the token, and answer 201 with ${c('Location')} (${c('/bookings/<id>')}) and the booking, its members in the same order as in ${c('BOOKINGS')}. Header names in ${c('req.headers')} are lower case.</p>`,
  vi: `<p><b>Câu 25. Một request, một câu trả lời.</b> Khối ở trên cho sẵn phòng, lượt đặt và token trong bộ nhớ. Viết ${c('handle(req)')} chỉ cho ${c('POST /bookings')}. Hàm trả ${c('{ status, headers, body }')}; ${c('body')} của lỗi luôn là ${c('{ code }')} cộng các trường nêu dưới đây. Kiểm theo đúng thứ tự và dừng ở lỗi đầu tiên:</p><ol>
<li>đường dẫn không phải ${c('/bookings')}: 404 ${c('NOT_FOUND')};</li>
<li>phương thức không phải POST: 405 ${c('METHOD_NOT_ALLOWED')} kèm header ${c('Allow: POST')};</li>
<li>không có token đã biết (${c('TOKENS')}): 401 ${c('UNAUTHENTICATED')} kèm header ${c('WWW-Authenticate: Bearer')};</li>
<li>${c('content-type')} không bắt đầu bằng ${c('application/json')}: 415 ${c('UNSUPPORTED_MEDIA_TYPE')};</li>
<li>chữ gửi lên không phải JSON hoặc không phải object: 400 ${c('BAD_JSON')};</li>
<li>hình dạng: ${c('labId')}, ${c('start')}, ${c('end')} phải là chuỗi và không được có trường nào khác: 400 ${c('VALIDATION')} kèm ${c('fields')}, tên mọi trường sai, đã sắp;</li>
<li>${c('end')} không sau ${c('start')}: 422 ${c('END_BEFORE_START')}; phòng không tồn tại: 422 ${c('UNKNOWN_LAB')};</li>
<li>trùng giờ trong cùng phòng: 409 ${c('BOOKING_CONFLICT')} kèm ${c('conflictWith')} (id). Hai lượt chạm nhau thì không trùng.</li></ol>
<p>Còn lại thì lưu lượt đặt với ${c('nextId()')} và người dùng của token, rồi trả 201 kèm ${c('Location')} (${c('/bookings/<id>')}) và lượt đặt, các trường theo thứ tự như trong ${c('BOOKINGS')}. Tên header trong ${c('req.headers')} viết thường.</p>`,
  cho: String.raw`
'use strict';
const TOKENS = { tok_an: 'u_an', tok_binh: 'u_binh' };
const LABS = ['lab_1', 'lab_2'];
const BOOKINGS = [
  { id: 'bk_1', labId: 'lab_1', userId: 'u_binh', start: '2026-10-05T09:00:00Z', end: '2026-10-05T11:00:00Z' },
];
let n = 1;
const nextId = () => 'bk_' + (++n);
`,
  viet: String.raw`
function handle(req) {
  // TODO: follow the eight steps in order
  return { status: 501, headers: {}, body: { code: 'TODO' } };
}
`,
  chay: String.raw`
const OK = { labId: 'lab_1', start: '2026-10-05T11:00:00Z', end: '2026-10-05T12:00:00Z' };
const send = (label, over = {}, body = OK) => {
  const req = { method: 'POST', path: '/bookings', headers: { authorization: 'Bearer tok_an', 'content-type': 'application/json' }, text: typeof body === 'string' ? body : JSON.stringify(body), ...over };
  const r = handle(req);
  console.log(label.padEnd(26) + r.status + ' ' + JSON.stringify(r.headers) + ' ' + JSON.stringify(r.body));
};
send('other path', { path: '/labs' });
send('DELETE', { method: 'DELETE', headers: {} });
send('no token', { headers: { 'content-type': 'application/json' } });
send('unknown token', { headers: { authorization: 'Bearer nope', 'content-type': 'application/json' } });
send('inherited name', { headers: { authorization: 'Bearer constructor', 'content-type': 'application/json' } });
send('text/plain', { headers: { authorization: 'Bearer tok_an', 'content-type': 'text/plain' } });
send('broken JSON', {}, '{"labId":');
send('a JSON array', {}, []);
send('two wrong, one unknown', {}, { labId: 7, start: OK.start, role: 'ADMIN' });
send('end = start', {}, { ...OK, end: OK.start });
send('unknown lab', {}, { ...OK, labId: 'lab_9' });
send('inside bk_1', {}, { labId: 'lab_1', start: '2026-10-05T09:30:00Z', end: '2026-10-05T10:00:00Z' });
send('around bk_1', {}, { labId: 'lab_1', start: '2026-10-05T08:00:00Z', end: '2026-10-05T12:00:00Z' });
send('touches bk_1');
send('same slot, other lab', {}, { labId: 'lab_2', start: '2026-10-05T09:00:00Z', end: '2026-10-05T11:00:00Z' });
send('charset in the header', { headers: { authorization: 'Bearer tok_binh', 'content-type': 'application/json; charset=utf-8' } });
`,
  giai: String.raw`
function handle(req) {
  const fail = (status, code, extra = {}, headers = {}) => ({ status, headers, body: { code, ...extra } });
  if (req.path !== '/bookings') return fail(404, 'NOT_FOUND');
  if (req.method !== 'POST') return fail(405, 'METHOD_NOT_ALLOWED', {}, { Allow: 'POST' });

  const token = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  // hasOwn: every object also inherits names such as "constructor", and those are not tokens
  const userId = token && Object.hasOwn(TOKENS, token[1]) ? TOKENS[token[1]] : null;
  if (!userId) return fail(401, 'UNAUTHENTICATED', {}, { 'WWW-Authenticate': 'Bearer' });
  if (!(req.headers['content-type'] || '').startsWith('application/json')) return fail(415, 'UNSUPPORTED_MEDIA_TYPE');

  let input;
  try { input = JSON.parse(req.text); } catch { return fail(400, 'BAD_JSON'); }
  if (input === null || typeof input !== 'object' || Array.isArray(input)) return fail(400, 'BAD_JSON');

  const known = ['labId', 'start', 'end'];
  const fields = [...known.filter((k) => typeof input[k] !== 'string'), ...Object.keys(input).filter((k) => !known.includes(k))].sort();
  if (fields.length) return fail(400, 'VALIDATION', { fields });

  if (input.end <= input.start) return fail(422, 'END_BEFORE_START');
  if (!LABS.includes(input.labId)) return fail(422, 'UNKNOWN_LAB');
  const clash = BOOKINGS.find((b) => b.labId === input.labId && b.start < input.end && input.start < b.end);
  if (clash) return fail(409, 'BOOKING_CONFLICT', { conflictWith: clash.id });

  const booking = { id: nextId(), labId: input.labId, userId, start: input.start, end: input.end };
  BOOKINGS.push(booking);
  return { status: 201, headers: { Location: '/bookings/' + booking.id }, body: booking };
}
`,
  rubric: RUBRIC_API,
  sai: [
    ['chạm nhau bị coi là trùng', 'b.start < input.end && input.start < b.end', 'b.start <= input.end && input.start <= b.end'],
    ['chỉ báo lỗi trường đầu tiên', "{ fields }", '{ fields: fields.slice(0, 1) }'],
    ['quên trường lạ', ', ...Object.keys(input).filter((k) => !known.includes(k))', ''],
    ['quên Allow', "{ Allow: 'POST' }", '{}'],
    ['tên thừa kế được coi là token', 'token && Object.hasOwn(TOKENS, token[1])', 'token'],
    ['401 thiếu WWW-Authenticate', ", {}, { 'WWW-Authenticate': 'Bearer' }", ''],
    ['bỏ sót lượt bao trùm', 'b.start < input.end && input.start < b.end', 'b.start <= input.start && input.start < b.end'],
  ],
  dung: [
    ['tra token bằng Map', 'token && Object.hasOwn(TOKENS, token[1]) ? TOKENS[token[1]] : null', 'token ? new Map(Object.entries(TOKENS)).get(token[1]) : undefined'],
    ['trùng giờ viết ngược', 'b.start < input.end && input.start < b.end', '!(b.end <= input.start || b.start >= input.end)'],
    ['so giờ bằng Date', 'input.end <= input.start', 'Date.parse(input.end) <= Date.parse(input.start)'],
  ],
});

const Q26 = codeQ({
  id: 'PT1-26', points: 4,
  en: `<p><b>Question 26. A cursor that survives an insert.</b> ${c('ROWS')} holds bookings in no particular order. Write four functions.</p><ul>
<li>${c('encodeCursor(value)')} and ${c('decodeCursor(text)')}: JSON in base64url. ${c('decodeCursor')} returns ${c('null')} for anything that is not a cursor made by you: broken text, or an object without the three members ${c('start')}, ${c('id')}, ${c('f')} as strings.</li>
<li>${c('compare(a, b)')}: by ${c('start')}, then by the number in the id, so ${c('bk_9')} comes before ${c('bk_10')}.</li>
<li>${c('list(query)')}: ${c('query')} may have ${c('labId')}, ${c('limit')} (default 2, whole number 1 to 5) and ${c('cursor')}. A bad limit gives ${c('{ status: 400, code: "BAD_LIMIT" }')}, an unreadable cursor ${c('BAD_CURSOR')}, a cursor issued for another ${c('labId')} filter ${c('CURSOR_MISMATCH')}. Otherwise ${c('{ status: 200, ids, next }')}: the ids of the page and the cursor of the last row, or ${c('null')} when nothing follows.</li></ul>
<p>The member ${c('f')} of the cursor remembers the filter; use ${c("query.labId || ''")}. A page starts after the position of the cursor, even when that row has been deleted.</p>`,
  vi: `<p><b>Câu 26. Cursor sống sót khi có hàng mới chèn vào.</b> ${c('ROWS')} giữ các lượt đặt, không theo thứ tự nào. Viết bốn hàm.</p><ul>
<li>${c('encodeCursor(value)')} và ${c('decodeCursor(text)')}: JSON dạng base64url. ${c('decodeCursor')} trả ${c('null')} cho mọi thứ không phải cursor do bạn làm ra: chữ hỏng, hoặc object thiếu một trong ba trường ${c('start')}, ${c('id')}, ${c('f')} dạng chuỗi.</li>
<li>${c('compare(a, b)')}: theo ${c('start')}, rồi theo số nằm trong id, để ${c('bk_9')} đứng trước ${c('bk_10')}.</li>
<li>${c('list(query)')}: ${c('query')} có thể có ${c('labId')}, ${c('limit')} (mặc định 2, số nguyên từ 1 tới 5) và ${c('cursor')}. limit sai cho ${c('{ status: 400, code: "BAD_LIMIT" }')}, cursor không đọc được cho ${c('BAD_CURSOR')}, cursor cấp cho bộ lọc ${c('labId')} khác cho ${c('CURSOR_MISMATCH')}. Còn lại trả ${c('{ status: 200, ids, next }')}: các id của trang và cursor của hàng cuối, hoặc ${c('null')} khi phía sau không còn gì.</li></ul>
<p>Trường ${c('f')} của cursor ghi nhớ bộ lọc; dùng ${c("query.labId || ''")}. Trang bắt đầu sau vị trí của cursor, kể cả khi hàng đó đã bị xoá.</p>`,
  cho: String.raw`
'use strict';
const ROWS = [
  { id: 'bk_10', labId: 'lab_1', start: '2026-10-05T09:00:00Z' },
  { id: 'bk_2', labId: 'lab_2', start: '2026-10-05T07:00:00Z' },
  { id: 'bk_9', labId: 'lab_1', start: '2026-10-05T09:00:00Z' },
  { id: 'bk_4', labId: 'lab_1', start: '2026-10-05T13:00:00Z' },
  { id: 'bk_5', labId: 'lab_2', start: '2026-10-06T07:00:00Z' },
  { id: 'bk_7', labId: 'lab_1', start: '2026-10-07T07:00:00Z' },
];
`,
  viet: String.raw`
function encodeCursor(value) {
  // TODO
}

function decodeCursor(text) {
  // TODO
}

function compare(a, b) {
  // TODO
  return 0;
}

function list(query) {
  // TODO
  return { status: 200, ids: [], next: null };
}
`,
  chay: String.raw`
const show = (label, r) => console.log(label.padEnd(30) + r.status + ' ' + (r.code || r.ids.join(',') + ' next=' + (r.next ? 'yes' : 'null')));
const walk = (q) => { const out = []; let cursor; for (let i = 0; i < 20; i++) { const r = list({ ...q, ...(cursor ? { cursor } : {}) }); out.push(r.ids.join(',')); if (!r.next) break; cursor = r.next; } return out.join(' | '); };
show('first page', list({}));
console.log('walk, 2 per page              ' + walk({}));
console.log('walk lab_1, 3 per page        ' + walk({ labId: 'lab_1', limit: 3 }));
console.log('walk, exactly one full page   ' + walk({ labId: 'lab_2', limit: 2 }));
const page1 = list({ limit: 3 });
ROWS.push({ id: 'bk_11', labId: 'lab_1', start: '2026-10-05T06:00:00Z' });
show('insert at the front, page 2', list({ limit: 3, cursor: page1.next }));
ROWS.splice(ROWS.findIndex((b) => b.id === 'bk_10'), 1);
show('last row deleted, page 2', list({ limit: 3, cursor: page1.next }));
show('limit 0', list({ limit: 0 }));
show('limit 6', list({ limit: 6 }));
show('limit 2.5', list({ limit: 2.5 }));
show('garbage cursor', list({ cursor: 'not-a-cursor' }));
show('valid JSON, wrong members', list({ cursor: Buffer.from('{"page":2}').toString('base64url') }));
show('JSON null as cursor', list({ cursor: Buffer.from('null').toString('base64url') }));
show('cursor of another filter', list({ labId: 'lab_1', cursor: page1.next }));
show('empty result', list({ labId: 'lab_9' }));
console.log('url safe                      ' + /^[A-Za-z0-9_-]+$/.test(page1.next));
`,
  giai: String.raw`
function encodeCursor(value) {
  return Buffer.from(JSON.stringify(value), 'utf8').toString('base64url');
}

function decodeCursor(text) {
  try {
    const v = JSON.parse(Buffer.from(String(text), 'base64url').toString('utf8'));
    const ok = v !== null && typeof v === 'object' && ['start', 'id', 'f'].every((k) => typeof v[k] === 'string');
    return ok ? v : null;
  } catch {
    return null;
  }
}

function compare(a, b) {
  if (a.start !== b.start) return a.start < b.start ? -1 : 1;
  return Number(a.id.split('_')[1]) - Number(b.id.split('_')[1]);
}

function list(query) {
  const limit = query.limit === undefined ? 2 : query.limit;
  if (!Number.isInteger(limit) || limit < 1 || limit > 5) return { status: 400, code: 'BAD_LIMIT' };
  const f = query.labId || '';
  let after = null;
  if (query.cursor !== undefined) {
    after = decodeCursor(query.cursor);
    if (!after) return { status: 400, code: 'BAD_CURSOR' };
    if (after.f !== f) return { status: 400, code: 'CURSOR_MISMATCH' };
  }
  const rows = ROWS.filter((r) => !f || r.labId === f).sort(compare).filter((r) => !after || compare(r, after) > 0);
  const page = rows.slice(0, limit);
  const last = page[page.length - 1];
  const next = rows.length > limit ? encodeCursor({ start: last.start, id: last.id, f }) : null;
  return { status: 200, ids: page.map((r) => r.id), next };
}
`,
  rubric: RUBRIC_API,
  sai: [
    ['sắp id theo chữ', "Number(a.id.split('_')[1]) - Number(b.id.split('_')[1])", '(a.id < b.id ? -1 : a.id > b.id ? 1 : 0)'],
    ['bỏ khoá phụ', 'compare(r, after) > 0', 'r.start > after.start'],
    ['next còn khi trang vừa đủ', 'rows.length > limit', 'page.length === limit'],
    ['không kiểm bộ lọc', "if (after.f !== f) return { status: 400, code: 'CURSOR_MISMATCH' };", ''],
    ['sửa thứ tự: nhận mọi object', "['start', 'id', 'f'].every((k) => typeof v[k] === 'string')", 'true'],
  ],
  dung: [
    ['so id bằng localeCompare numeric', "Number(a.id.split('_')[1]) - Number(b.id.split('_')[1])", "a.id.localeCompare(b.id, 'en', { numeric: true })"],
    ['lấy thừa một hàng', 'rows.length > limit', 'rows.slice(0, limit + 1).length > limit'],
  ],
});

export default {
  course: { slug: 'api-design' },
  exams: [{
    kind: 'FE', code: 'PT1', source: 'SAMPLE', sortOrder: 1,
    title: B('Progress Test 1: Section 0 to Chapter 4 (resources, errors, lists, versions)', 'Kiểm tra tiến độ 1: Mục 0 tới Chương 4 (tài nguyên, lỗi, danh sách, phiên bản)'),
    description: B('The first part of API & System Design: HTTP line by line, resources and methods, status codes, one error format, pagination that does not repeat rows, and changes that do not break old apps. 24 multiple-choice questions and 2 coding questions.', 'Phần đầu của khoá API & System Design: HTTP từng dòng, tài nguyên và phương thức, mã trạng thái, một định dạng lỗi, phân trang không lặp hàng, và thay đổi không làm hỏng app cũ. 24 câu trắc nghiệm và 2 câu lập trình.'),
    durationMinutes: 75, totalPoints: 10, passMark: 5, shuffleQuestions: false, shuffleOptions: false, isPublished: true,
    instructions: ptInstructions(1, 'Section 0 to Chapter 4', 'Mục 0 tới Chương 4'),
    questions: xep([...CAU, Q25, Q26]),
  }],
};
