/** Chương 8, Lab 8 và bài kiểm. Bộ chấm chạy thật (30/12/2026): FastAPI 0.168.4, Starlette 1.11.2, Uvicorn 0.58.0, httpx2. */
import fs from 'node:fs';
import { bai, h, p, ul, bang, bay, hinh, ma, chay, phaiRa, quiz } from './_chung.mjs';

const LG = (t) => fs.readFileSync(new URL(`./_du-lieu/lab8/a/${t}`, import.meta.url), 'utf8');
const CHAM = chay({ id: '8-7-cham', o: '8-7-lab', motLan: true, co: ['world.py', 'check_lab8.py'], tep: { 'main.py': LG('main.py'), 'problems.py': LG('problems.py') }, lenh: 'uv run check_lab8.py' });
const SO_LOI = 73;

const B7 = bai({
  so: '8.7', slug: 'fa-8-7-lab', ten: ['Lab 8: photos of the delivery', 'Lab 8: ảnh giao hàng'],
  h2: ['A photo in front of the door', 'Tấm ảnh trước cửa nhà'],
  moTa: 'Dựng cổng nhận ảnh giao hàng chịu được đời thật: ảnh dởm, tên tệp ác ý, 300 MB không báo trước, đường dây đứt, gửi dồn, ổ đĩa hỏng. Mọi lời từ chối theo đúng một khuôn, có số để tra nhật ký, và trang web của bạn đọc được. Bộ chấm đóng vai tất cả những kẻ gây rối.',
  lead: ['“It says delivered, but I have nothing.” From now on the driver takes a photo in front of the door, and the dispatcher looks it up. It sounds like one route with twenty lines. Then the first evening comes: one phone sends the same photo four times because the line was bad, another one sends a video, somebody sends a web page with the name `door.jpg`, and at nine the disk is full. In this lab you build the small gate that stays friendly through all of it.', '“Ghi là đã giao, mà tôi có nhận được gì đâu.” Từ giờ tài xế chụp một tấm ảnh trước cửa, và điều phối viên mở ra xem. Nghe như một đường với hai mươi dòng mã. Rồi buổi tối đầu tiên đến: một điện thoại gửi cùng tấm ảnh bốn lần vì sóng yếu, một chiếc khác gửi cả video, có người gửi một trang web mang tên `door.jpg`, và chín giờ thì đầy đĩa. Trong lab này, bạn dựng cái cổng nhỏ vẫn nhã nhặn qua hết mọi chuyện đó.'],
  khoi: [
    h('1. The way of a photo', '1. Đường đi của một tấm ảnh'),
    hinh(`
 phone ──▶ may the page read it?      (CORS)
              ▼
           number, crash into 500      (every answer)
              ▼
           announced too big?   ──▶ 413
              ▼
           who? how often? whose? ──▶ 401 429 404 403
              ▼
           what is it really?   ──▶ 415
              ▼
           known already? five?  ──▶ 200 409
              ▼
           aux name ──▶ rename ──▶ list ──▶ 201
`, `
 điện thoại ──▶ trang này được đọc không?   (CORS)
              ▼
           đánh số, sự cố thành 500     (mọi câu trả lời)
              ▼
           tự báo là quá lớn?    ──▶ 413
              ▼
           ai? dày quá? đơn của ai? ──▶ 401 429 404 403
              ▼
           thật ra nó là gì?     ──▶ 415
              ▼
           có rồi à? đủ năm?      ──▶ 200 409
              ▼
           tên tạm ──▶ đổi tên ──▶ ghi sổ ──▶ 201
`),
    p('Everything in it comes from this chapter. New is only that it all has to hold **at the same time**. The parcels and the drivers come from `world.py`; the list of photos may live in memory, the photos themselves lie on the disk. One process.', 'Mọi thứ trong đó đều đã học ở chương này. Điều mới là tất cả phải đúng **cùng một lúc**. Đơn hàng và tài xế lấy từ `world.py`; danh sách ảnh được phép nằm trong bộ nhớ, còn ảnh thì nằm trên đĩa. Một tiến trình.'),
    h('2. The contract', '2. Hợp đồng'),
    p('A new folder, `uv run fresh.py 8-7-lab`, and a `main.py` with `app`. More files are up to you. The driver is named in the header `X-Driver: D07`, without a password (you built that in Lab 5):', 'Một thư mục mới, `uv run fresh.py 8-7-lab`, và một tệp `main.py` có `app`. Thêm tệp hay không tuỳ bạn. Tài xế xưng tên trong header `X-Driver: D07`, không có mật khẩu (phần đó bạn đã dựng ở Lab 5):'),
    bang([['Question', 'Câu hỏi'], ['Good answer', 'Câu trả lời tốt'], ['Refusals', 'Từ chối']],
      ['`GET /v1/health`', '`{"ok": true}`', ''],
      ['`POST /v1/parcels/{code}/photos`', ['201, the card, `Location`; the same photo again: 200, the same card, the same `Location`', '201, tấm thẻ, `Location`; gửi lại đúng ảnh đó: 200, vẫn tấm thẻ đó, vẫn `Location` đó'], ['eight kinds, see part 3', 'tám kiểu, xem mục 3']],
      ['`GET /v1/parcels/{code}/photos`', ['the cards, oldest first', 'các tấm thẻ, cũ nhất đứng đầu'], '401, 403, 404'],
      ['`GET /v1/photos/{id}`', ['the photo itself, with its real type, `nosniff`, and not for shared caches', 'chính tấm ảnh, đúng loại thật, có `nosniff`, và không cho cache dùng chung giữ'], ['401; 404, also if it belongs to somebody else’s parcel', '401; 404, kể cả khi ảnh thuộc đơn của người khác']]),
    p('A card:', 'Một tấm thẻ:'),
    ma('json', `
{"id": "q3Zt0kXv9bLrA1sW", "parcel": "SM-2052", "kind": "image/jpeg",
 "bytes": 184220, "sha256": "9f2c…", "name": "door.jpg"}
`, ''),
    ul(['**`id`**: at least 16 characters, not to be guessed. **`name`**: what the sender called the file, without folders (`/` and `\\`), at most 100 characters. It is only shown, never used.', '**`id`**: ít nhất 16 ký tự, không đoán được. **`name`**: tên người gửi đặt cho tệp, bỏ phần thư mục (`/` và `\\`), nhiều nhất 100 ký tự. Chỉ để hiện ra, không bao giờ dùng.'],
      ['**The form** has exactly one file in the field `photo`. **At most 2,000,000 bytes**, and exactly that many is still allowed. **JPEG, PNG or WebP**, recognised by the content.', '**Form** có đúng một tệp ở trường `photo`. **Nhiều nhất 2.000.000 byte**, đúng bằng thì vẫn được. **JPEG, PNG hoặc WebP**, nhận ra theo nội dung.'],
      ['**Five photos per parcel.** The same photo counts once, even if it arrives eight times at the same moment.', '**Mỗi đơn năm tấm.** Cùng một ảnh chỉ tính một lần, kể cả khi tám bản tới cùng một lúc.'],
      ['**In the folder** there is exactly one file per photo taken, and nothing else: no halves, no leftovers.', '**Trong thư mục** có đúng một tệp cho mỗi ảnh đã nhận, ngoài ra không có gì: không nửa tệp, không đồ thừa.'],
      ['**Sending costs a coin**, looking costs none. Every attempt by a real driver counts, successful or not, a broken form too. (Only a body that announces itself as too large may be sent away for free.) A driver has `LIMIT` coins; a new one comes every `WINDOW / LIMIT` seconds. `Retry-After` says when the next one is there.', '**Gửi tốn một đồng xu**, xem thì không. Lần thử nào của tài xế thật cũng tính, thành công hay không, kể cả khi form hỏng. (Chỉ có thân yêu cầu tự báo là quá lớn thì được phép đuổi về mà không tính.) Một tài xế có `LIMIT` đồng; cứ `WINDOW / LIMIT` giây lại thêm một đồng. `Retry-After` nói khi nào có đồng kế tiếp.']),
    p('Four environment variables: `PHOTOS`, the folder (without it: `photos`), `LIMIT`, how many coins (30), `WINDOW` in seconds (60), and `PAGES`, the web pages that may read along, separated by commas (none).', 'Bốn biến môi trường: `PHOTOS` là thư mục (không có thì `photos`), `LIMIT` là số đồng xu (30), `WINDOW` tính bằng giây (60), và `PAGES` là các trang web được đọc, cách nhau bằng dấu phẩy (không có trang nào).'),
    h('3. One form for every refusal', '3. Một khuôn cho mọi lời từ chối'),
    ma('json', `
{"status": 415, "code": "no_photo",
 "detail": "⟦JPEG, PNG or WebP, please|||Xin gửi JPEG, PNG hoặc WebP⟧",
 "request_id": "4f0c9a77b1d2e835"}
`, ''),
    bang([['Number', 'Số'], '`code`', ['When', 'Khi nào']],
      ['401', '`who_are_you`', ['`X-Driver` is missing or is no driver', 'thiếu `X-Driver`, hoặc đó không phải tài xế']],
      ['403', '`not_yours`', ['the parcel is with somebody else, or with nobody yet', 'đơn đang ở người khác, hoặc chưa ở ai']],
      ['404', '`no_such_parcel`, `no_such_photo`, `not_found`', ['parcel, photo, or the address itself', 'đơn, ảnh, hoặc chính địa chỉ đó']],
      ['405', '`wrong_method`', ['with the header `Allow`', 'kèm header `Allow`']],
      ['409', '`enough`', ['a sixth photo', 'tấm ảnh thứ sáu']],
      ['413', '`too_large`', ['more than 2,000,000 bytes', 'hơn 2.000.000 byte']],
      ['415', '`no_photo`', ['everything that is none of the three kinds, the empty file too', 'mọi thứ không thuộc ba loại, kể cả tệp rỗng']],
      ['422', '`wrong_form`', ['no form, no `photo`, a text instead of a file, two photos', 'không phải form, thiếu `photo`, là chữ chứ không phải tệp, hai tấm ảnh']],
      ['429', '`too_often`', ['with `Retry-After`', 'kèm `Retry-After`']],
      ['500', '`our_fault`', ['the disk is broken; not a word about how', 'ổ đĩa hỏng; không nói một lời vì sao'] ]),
    ul(['The type is `application/problem+json`. **All** refusals look like this, also those which the framework itself utters.', 'Loại nội dung là `application/problem+json`. **Mọi** lời từ chối đều như vậy, kể cả những lời do chính framework nói ra.'],
      ['**Every answer** carries `X-Request-ID`; `request_id` is the same number. If the caller sends one with 8 to 64 letters, digits or hyphens, it is kept, otherwise you invent one. (Only the preflight does not need it.)', '**Câu trả lời nào** cũng mang `X-Request-ID`; `request_id` là đúng số đó. Bên gọi gửi sẵn một số gồm 8 tới 64 chữ cái, chữ số hoặc gạch nối thì giữ nguyên, không thì bạn tự đặt. (Riêng câu hỏi dò trước thì không cần.)'],
      ['**The pages in `PAGES`** may read every answer, also a 413 and a 500, may send `X-Driver`, and see `X-Request-ID` and `Retry-After`. Foreign pages: nothing. Cookies: none.', '**Các trang trong `PAGES`** được đọc mọi câu trả lời, kể cả 413 và 500, được gửi `X-Driver`, và nhìn thấy `X-Request-ID` cùng `Retry-After`. Trang lạ: không được gì. Cookie: không có.'],
      ['**A 500** leaves the traceback in the log, together with the number.', '**Số 500** để lại traceback trong nhật ký, kèm theo con số đó.']),
    p('Where several refusals are possible at once, the order is up to you.', 'Khi có nhiều lý do từ chối cùng lúc thì thứ tự là tuỳ bạn.'),
    h('4. The marker and the points', '4. Bộ chấm và thang điểm'),
    p('`check_lab8.py` starts your `main.py` itself, with a temporary folder for the photos, and is finished in a few seconds. It never touches your own folder `photos`.', '`check_lab8.py` tự bật `main.py` của bạn, với một thư mục ảnh tạm thời, và xong trong vài giây. Nó không đụng tới thư mục `photos` của bạn.'),
    bang([['What', 'Phần'], ['Who marks', 'Ai chấm'], ['Points', 'Điểm']],
      [['Thirteen groups, 5 points each', 'Mười ba nhóm, mỗi nhóm 5 điểm'], '`check_lab8.py`', '65'],
      [['`web/index.html`: choose a photo, see it, and for every refusal a sentence that a driver understands, with the number to pass on', '`web/index.html`: chọn ảnh, thấy ảnh, và với mỗi lời từ chối là một câu mà tài xế hiểu được, kèm con số để báo lại'], ['a person, who tries a photo, a PDF and a video', 'một người khác, thử một tấm ảnh, một tệp PDF và một video'], '15'],
      [['`test_photos.py`: three tests of your own; one of them turns red when half a file is left behind', '`test_photos.py`: ba test của riêng bạn; một trong số đó đỏ lên khi có nửa tệp bị bỏ lại'], ['a person', 'một người khác'], '10'],
      [['The code: is there one place that builds a refusal? Is the reason for each limit written down?', 'Phần mã: có đúng một chỗ dựng lời từ chối không? Lý do của từng giới hạn có được ghi lại không?'], ['a person', 'một người khác'], '10']),
    p(`How far to trust it: two solutions of different build (checks as dependencies, with a hand-written ASGI middleware; everything in one route, with a folder per parcel) both get 65, and ${SO_LOI} mistakes that we planted ourselves, one after the other, all lose points. No stranger has tried it yet. What it does not see: whether several processes would get in each other’s way, and what remains after a restart.`, `Tin nó tới đâu: hai lời giải dựng khác nhau (một bản kiểm bằng dependency, middleware ASGI tự viết; bản kia gom vào một đường, mỗi đơn một thư mục) đều được 65, và ${SO_LOI} lỗi do chính chúng tôi cài vào, từng lỗi một, đều bị trừ điểm. Chưa có người ngoài nào thử. Những gì nó không nhìn thấy: nhiều tiến trình có giẫm chân nhau không, và khởi động lại thì còn gì.`),
    phaiRa(CHAM),
    bay(['the refusal that is not yours', 'lời từ chối không phải của bạn'], 'You have put everything into one form, and then a 413 comes out as bare text. It is not in your code, that is the point: as soon as a body **announces** itself larger than `max_body_size`, the framework replaces whatever you answer with its own `Content Too Large`. At `FastAPI(max_body_size=…)` it even stands outside your middleware, so number and CORS are missing as well. Look at `Content-Length` yourself, in your own middleware, and refuse before the framework gets to see it. You still need `max_body_size` at the route, for all those who announce nothing.', 'Bạn đã gom mọi thứ vào một khuôn, rồi một số 413 lại ra ngoài dưới dạng chữ trơn. Nó không nằm trong mã của bạn, và đó chính là vấn đề: hễ phần thân **tự báo** là lớn hơn `max_body_size` thì framework thay câu trả lời của bạn, bất kể là gì, bằng câu `Content Too Large` của nó. Đặt ở `FastAPI(max_body_size=…)` thì nó còn đứng ngoài cả middleware của bạn, nên thiếu luôn con số và CORS. Hãy tự nhìn `Content-Length` trong middleware của mình và từ chối trước khi framework kịp thấy. Vẫn cần `max_body_size` ở đường đó, để lo cho những ai không báo trước gì.'),
    h('Stuck?', 'Bí à?'),
    bang([['Red group', 'Nhóm đỏ'], ['Look at', 'Xem lại']],
      [['eight times the same photo', 'tám lần cùng một ảnh'], ['looking and noting must be one step: a lock around both, Lesson 1.6', 'nhìn và ghi phải là một bước: một ổ khoá bao cả hai, Bài 1.6']],
      [['what it really is', 'thật ra nó là gì'], ['the first twelve bytes, Lesson 8.5; RIFF alone is not enough, sounds are RIFF too', 'mười hai byte đầu, Bài 8.5; chỉ RIFF thì chưa đủ, tệp âm thanh cũng là RIFF']],
      [['two megabytes', 'hai megabyte'], ['the form around the photo needs some bytes too: ceiling of the body a little higher, then `photo.size`', 'cái form bọc quanh ảnh cũng tốn vài byte: trần của phần thân nhỉnh hơn một chút, rồi xét `photo.size`']],
      [['the flood', 'cơn lũ'], ['who announces nothing is only caught while reading: `max_body_size` at the route', 'ai không báo trước thì chỉ bắt được trong lúc đọc: `max_body_size` ở đường đó']],
      [['not too often', 'gửi dày quá'], ['the token bucket, Lesson 8.4; the marker sends a different `X-Forwarded-For` each time, so count drivers; and with `photo: UploadFile` in the route the form is opened before your dependencies run, so a broken one costs nothing: Lesson 8.5, part 2', 'xô token, Bài 8.4; bộ chấm mỗi lần gửi một `X-Forwarded-For` khác nhau, nên hãy đếm tài xế; và khai `photo: UploadFile` ở đường thì form được mở trước khi dependency chạy, nên form hỏng chẳng tốn đồng nào: Bài 8.5, mục 2']],
      [['one form', 'một khuôn'], ['the 404 of the framework is a `starlette.exceptions.HTTPException`; whoever catches only the one from `fastapi` misses it, Lesson 8.1', '404 của framework là `starlette.exceptions.HTTPException`; ai chỉ bắt lớp của `fastapi` thì bỏ sót, Bài 8.1']],
      [['thirty at once', 'ba mươi người cùng lúc'], ['the number belongs in a `ContextVar` or in `request.state`, Lesson 8.2', 'con số phải nằm trong `ContextVar` hoặc `request.state`, Bài 8.2']],
      [['the disk breaks', 'ổ đĩa hỏng'], ['crash into 500 **inside** CORS, Lesson 8.3; and first the file, then the card', 'biến sự cố thành 500 ở **bên trong** CORS, Bài 8.3; và tệp trước, thẻ sau']]),
    p('And in real life? Then the cards go into the database (a unique index over parcel and `sha256` keeps out the same photo; so that two different photos do not both become the fifth, you also lock the line of the parcel, Lesson 4.5), the photos into an object store with presigned URLs, and the coins into Redis. The contract stays the same.', 'Còn ngoài đời thật? Khi đó thẻ nằm trong cơ sở dữ liệu (chỉ mục duy nhất trên đơn và `sha256` chặn ảnh trùng; còn để hai ảnh khác nhau không cùng thành tấm thứ năm thì vẫn phải khoá dòng của đơn, Bài 4.5), ảnh nằm trong kho lưu trữ đối tượng với URL ký sẵn, và đồng xu nằm trong Redis. Hợp đồng vẫn y nguyên.'),
  ],
  lab: { phut: 180, viec: [
    ['Begin with the way out, not with the photo: number, form of the refusals, crash, CORS. Several groups are about that, and everything later profits from it.', 'Bắt đầu từ lối ra, chưa phải từ tấm ảnh: con số, khuôn từ chối, sự cố, CORS. Nhiều nhóm hỏi về phần này, và mọi thứ sau đó đều được nhờ.'],
    ['Then one good photo, there and back.', 'Rồi tới một tấm ảnh tốt, đi và về.'],
    ['Then the bad ones, one line of the table after the other. After each one, look into the folder: is there anything lying around?', 'Rồi tới các tấm xấu, từng dòng một trong bảng. Sau mỗi dòng, nhìn vào thư mục: có gì rơi vãi không?'],
    ['At last the crowd: eight at once, five at most, coins.', 'Sau cùng là đám đông: tám tấm một lúc, nhiều nhất năm tấm, đồng xu.'],
    ['Write the page and hand the phone to somebody who knows nothing about it.', 'Viết trang web rồi đưa điện thoại cho một người không biết gì về nó.'],
  ], dat: ['65 of 65 from the machine, and a stranger understands every refusal on your page.', 'đủ 65 trên 65 của máy, và một người lạ hiểu được mọi lời từ chối trên trang của bạn.'],
  giai: [p('One of many ways. `problems.py` knows nothing about photos: it is the way out, and you can take it along into your next project. In `main.py` the checks are dependencies, the form is opened by the last of them, and the lock is held only for the moment in which we look, save and note.', 'Một trong nhiều cách. `problems.py` không biết gì về ảnh: nó là lối ra, và bạn mang theo sang dự án sau được. Trong `main.py`, các bước kiểm là dependency, dependency cuối cùng mới mở form, còn ổ khoá chỉ giữ đúng khoảnh khắc nhìn, lưu và ghi sổ.'), CHAM] },
  tu: [['problem details', 'A fixed form for errors in JSON (RFC 9457).', 'Khuôn cố định cho lỗi viết bằng JSON (RFC 9457).', 'khuôn báo lỗi'], ['chunked', 'A body that comes in pieces, without saying how long it will be.', 'Phần thân tới từng khúc, không nói trước là dài bao nhiêu.', 'gửi theo khúc'], ['deduplication', 'To recognise the same thing and keep it only once.', 'Nhận ra cùng một thứ và chỉ giữ một bản.', 'khử trùng lặp']],
  chot: [['Build the way out first, then the way in.', 'Dựng lối ra trước, rồi mới tới lối vào.'], ['The framework also speaks to your customers; listen to what it says.', 'Framework cũng nói chuyện với khách của bạn; hãy nghe xem nó nói gì.'], ['First the file, then the card, and nothing in between stays behind.', 'Tệp trước, thẻ sau, và thứ dở dang ở giữa không được ở lại.']],
  nguon: [['RFC 9457: Problem Details', ['The form, in the original.', 'Cái khuôn đó, bản gốc.'], 'https://www.rfc-editor.org/rfc/rfc9457.html'], ['Starlette: Middleware', ['Order, `ContextVar`, and what `BaseHTTPMiddleware` cannot do.', 'Thứ tự, `ContextVar`, và những gì `BaseHTTPMiddleware` không làm được.'], 'https://starlette.dev/middleware/']],
});

const B8 = quiz({
  so: '8.8', slug: 'fa-8-8-quiz', ten: ['Chapter 8 quiz', 'Kiểm tra Chương 8'],
  moTa: '10 câu: 404 lọt khỏi khuôn lỗi, thứ tự middleware, số 500 mà trang không đọc được, CORS chặn ai, X-Forwarded-For giả, ba worker, trần đặt sau lúc đọc, tên tệp lạ, số cũ quay lại trong cache, và câu trả lời của mô hình phát cho nhầm người.',
  lead: ['Ten small situations at the gate of your API.', 'Mười tình huống nhỏ ở cổng vào API của bạn.'],
  tuKiem: [['My Lab 8 has 65 points, and a stranger has tried the page.', 'Lab 8 của tôi được 65 điểm, và đã có người lạ thử trang web.'], ['I can draw in which order my middlewares run, on the way in and on the way out.', 'Tôi vẽ được các middleware của mình chạy theo thứ tự nào, cả lúc vào lẫn lúc ra.'], ['For each cache I can say who may see what lies in it.', 'Với từng cache, tôi nói được ai được xem thứ nằm trong đó.']],
  vt: [2, 0, 3, 1, 2, 0, 3, 1, 0, 2],
  cau: [
    [['You catch `fastapi.HTTPException` and shape every error nicely. A call to an unknown address still answers `{"detail": "Not Found"}`. Why?', 'Bạn bắt `fastapi.HTTPException` và gọt mọi lỗi cho đẹp. Gọi một địa chỉ không có thì vẫn ra `{"detail": "Not Found"}`. Vì sao?'], [['The router raises the parent class, from Starlette', 'Router ném lớp cha, lớp của Starlette'], ['A 404 never passes through any handler', 'Số 404 không bao giờ qua handler nào'], ['Unknown addresses are answered by Uvicorn', 'Địa chỉ lạ thì Uvicorn tự trả lời'], ['Handlers work only for `async def` routes', 'Handler chỉ chạy cho đường `async def`']], ['`fastapi.HTTPException` is a child of `starlette.exceptions.HTTPException`. Catch the parent and you have both. Lesson 8.1.', '`fastapi.HTTPException` là lớp con của `starlette.exceptions.HTTPException`. Bắt lớp cha là có cả hai. Bài 8.1.']],
    [['`add_middleware(A)`, then `add_middleware(B)`. Who sees a request first?', '`add_middleware(A)`, rồi `add_middleware(B)`. Ai thấy yêu cầu trước?'], [['B, the last one added is outermost', 'B, cái thêm sau cùng nằm ngoài cùng'], ['A, in the order of the lines', 'A, theo thứ tự dòng'], ['Both at once, in two tasks', 'Cả hai cùng lúc, trong hai task'], ['The one with the shorter code', 'Cái có mã ngắn hơn']], ['Like coats: the last one you put on is the outer one. Lesson 8.2.', 'Như mặc áo: cái mặc sau cùng nằm ngoài. Bài 8.2.']],
    [['Your page gets good answers. When the server crashes, the console speaks of CORS. What is going on?', 'Trang của bạn nhận câu trả lời tốt bình thường. Khi máy chủ gặp sự cố thì console lại kêu về CORS. Chuyện gì vậy?'], [['The 500 is made outside the CORS middleware', 'Số 500 được tạo ra bên ngoài middleware CORS'], ['Browsers hide all 500s from pages', 'Trình duyệt giấu mọi số 500 với trang web'], ['A crash deletes the list of allowed pages', 'Sự cố làm mất danh sách trang được phép'], ['The preflight has expired in the meantime', 'Câu hỏi dò trước vừa hết hạn']], ['It has no `Access-Control-Allow-Origin`, so the page may not read it. Turn the crash into an answer further in. Lesson 8.3.', 'Nó không có `Access-Control-Allow-Origin` nên trang không được đọc. Hãy biến sự cố thành câu trả lời ở lớp bên trong. Bài 8.3.']],
    [['CORS is set up strictly. Against whom does it protect your API?', 'CORS được cài rất chặt. Nó bảo vệ API của bạn trước ai?'], [['Cross-origin browser reads', 'Trang khác origin đọc phản hồi'], ['Scripts with `curl` or `httpx2`', 'Script dùng `curl` hay `httpx2`'], ['Everybody without a valid token', 'Mọi ai không có token hợp lệ'], ['Forms that a foreign page sends off', 'Form mà trang lạ gửi đi']], ['The browser obeys, nobody else does, and simple forms get through as well. Login and rights remain your job. Lesson 8.3.', 'Chỉ trình duyệt nghe lời, và form đơn giản vẫn đi lọt. Đăng nhập và quyền vẫn là việc của bạn. Bài 8.3.']],
    [['Nginx stands in front of you. By which address do you count?', 'Nginx đứng trước bạn. Bạn đếm theo địa chỉ nào?'], [['The trusted proxy’s client IP', 'IP khách do proxy tin cậy báo'], ['The first one in `X-Forwarded-For`', 'Địa chỉ đầu tiên trong `X-Forwarded-For`'], ['`request.client.host`, without any setting', '`request.client.host`, không cần cài gì'], ['None, addresses cannot be trusted', 'Không cái nào, địa chỉ mạng không tin được']], ['The first entry is what the caller made up, and without the setting everybody is Nginx. Lesson 8.4.', 'Mục đầu tiên là thứ bên gọi bịa ra, còn không cài gì thì ai cũng là Nginx. Bài 8.4.']],
    [['“Five attempts per minute”, counted in a dictionary. In production three workers run. What does an attacker get?', '“Mỗi phút năm lần”, đếm trong một dictionary. Lên máy thật chạy ba worker. Kẻ xấu được mấy lần?'], [['Up to fifteen, each process counts for itself', 'Tới mười lăm, mỗi tiến trình tự đếm'], ['Five, the workers share their memory', 'Năm, các worker dùng chung bộ nhớ'], ['None, the dictionary is locked', 'Không lần nào, dictionary bị khoá'], ['Five, the first worker takes every login', 'Năm, worker đầu tiên nhận mọi lần đăng nhập']], ['Count in something that all share: PostgreSQL or Redis. Lesson 8.4.', 'Đếm ở chỗ mọi tiến trình dùng chung: PostgreSQL hoặc Redis. Bài 8.4.']],
    [['`if photo.size > 5_000_000: raise HTTPException(413)` is the first line of the route. Somebody sends 200 MB. What has happened before that line?', '`if photo.size > 5_000_000: raise HTTPException(413)` là dòng đầu của đường. Có người gửi 200 MB. Trước dòng đó đã xảy ra chuyện gì?'], [['All 200 MB have been received and lie on your disk', 'Cả 200 MB đã nhận xong và nằm trên đĩa của bạn'], ['Nothing, the size stands in the header', 'Chưa gì cả, cỡ tệp có sẵn trong header'], ['5 MB have been read, the rest was refused', 'Đã đọc 5 MB, phần còn lại bị từ chối'], ['The 200 MB lie in memory as `bytes`', '200 MB nằm trong bộ nhớ dưới dạng `bytes`']], ['The form is unpacked before your function begins. `max_body_size` stops earlier. Lesson 8.5.', 'Form được mở ra trước khi hàm của bạn bắt đầu. `max_body_size` chặn sớm hơn. Bài 8.5.']],
    [['An upload is called `../../main.py`, type `image/png`. What do you save it as?', 'Một tệp tải lên tên là `../../main.py`, loại `image/png`. Bạn lưu nó với tên gì?'], [['A random name with a safe suffix', 'Tên ngẫu nhiên, đuôi đã kiểm tra'], ['`main.py`, without the folders', '`main.py`, bỏ phần thư mục'], ['`main.png`, as the type says', '`main.png`, như loại tệp đã khai'], ['The same name, but in `uploads/`', 'Đúng tên đó, nhưng để trong `uploads/`']], ['Name and type are claims of the sender. Lesson 8.5.', 'Tên và loại tệp là lời khai của người gửi. Bài 8.5.']],
    [['After every change you delete the cache entry. Now and then the old number still comes back for a minute. How?', 'Sau mỗi thay đổi bạn xoá mục trong cache. Thỉnh thoảng số cũ vẫn quay lại suốt một phút. Bằng cách nào?'], [['A reader cached a stale value after deletion', 'Lượt đọc ghi giá trị cũ sau khi xoá cache'], ['Redis carries out deletes only once a minute', 'Redis mỗi phút mới thực hiện lệnh xoá một lần'], ['The TTL starts again after a delete', 'TTL bắt đầu lại sau khi xoá'], ['`delete` only hides an entry', '`delete` chỉ giấu mục đó đi']], ['A number of the edition in the key, read before counting, closes this gap. Lesson 8.6.', 'Đặt số ấn bản vào khoá, đọc nó trước khi đếm, là bịt được kẽ hở này. Bài 8.6.']],
    [['You cache answers of the model; the key is the hash of the question. What is the worst that can happen?', 'Bạn cache câu trả lời của mô hình; khoá là mã băm của câu hỏi. Chuyện tệ nhất có thể xảy ra là gì?'], [['A user sees another user’s reply', 'Khách thấy câu trả lời của người khác'], ['Two questions share one hash', 'Hai câu hỏi trùng một mã băm'], ['The model is asked once too often', 'Mô hình bị hỏi thừa một lần'], ['The answers get slower over time', 'Câu trả lời chậm dần theo thời gian']], ['Whatever the answer depends on belongs in the key: person, facts, prompt, model. Lesson 8.6.', 'Câu trả lời phụ thuộc vào gì thì cái đó phải nằm trong khoá: người, dữ kiện, prompt, mô hình. Bài 8.6.']],
  ],
});

export default [B7, B8];
