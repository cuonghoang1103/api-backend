/**
 * Spring Boot — 5.7: tải ảnh lên (+ quiz 5.8). Bổ sung 26/12/2026, đặt cuối Chương 5, không đánh số lại bài cũ.
 * Đã chạy thật: Spring Boot 4.1.2 (Tomcat 11.0.27) và chạy lại y hệt trên 4.2.1; OpenJDK 21.0.9; curl; fetch + FormData của Node 22.
 */
import { java, js, props, bash, out } from './_chung.mjs';
import { TAI } from './_bo-sung-ma.mjs';
import { Q, lk, mo, bang, ds, luuY, baiMoi, quizMoi } from './_bo-sung.mjs';

const HTTP_THO = out(`
POST /api/books/1/cover HTTP/1.1
Content-Type: multipart/form-data; boundary=----abc123

------abc123
Content-Disposition: form-data; name="file"; filename="cover.png"
Content-Type: image/png

…the bytes of the image…
------abc123--
`);
const TAO_ANH = bash(`
# any PNG or JPEG under 2 MB is fine for cover.png
echo '<script>alert(1)</script>' > fake.png            # HTML wearing a .png name
head -c 2500000 /dev/zero > big.png                    # 2.5 MB
touch empty.png
`);
const CHAY1 = out(`
$ curl -F file=@cover.png http://localhost:8080/api/books/1/cover
{"bookId":1,"url":"/api/covers/bf0cefd8-e70b-4ac7-9c79-488f8597a879.png"}   -> 200

$ curl -i http://localhost:8080/api/covers/bf0cefd8-e70b-4ac7-9c79-488f8597a879.png -o back.png
HTTP/1.1 200
X-Content-Type-Options: nosniff
Cache-Control: max-age=2592000, public
Content-Type: image/png
Content-Length: 1189

$ cmp back.png cover.png && echo identical
identical
`);
const CHAY2 = out(`
$ curl -F file=@fake.png http://localhost:8080/api/books/1/cover
{"detail":"This is not an image we can read", … "status":415,"title":"Unsupported Media Type"}

$ curl -F "file=@fake.png;type=image/png" http://localhost:8080/api/books/1/cover
{"detail":"This is not an image we can read", … "status":415,"title":"Unsupported Media Type"}

$ curl -F file=@big.png http://localhost:8080/api/books/1/cover
{"detail":"The image must be 2 MB or smaller", … "status":413,"title":"Content Too Large"}

$ curl -F file=@empty.png http://localhost:8080/api/books/1/cover
{"detail":"The file is empty", … "status":400,"title":"Bad Request"}

$ curl -F photo=@cover.png http://localhost:8080/api/books/1/cover
{"detail":"Required part 'file' is not present.", … "status":400,"title":"Bad Request"}

$ curl -F "file=@cover.png;filename=../../../evil.png" http://localhost:8080/api/books/1/cover
{"bookId":1,"url":"/api/covers/0a891883-6b85-414d-a79b-c2d84d74d90c.png"}   -> 200, but the name is ours
`);
const FORM_JS = js(`
async function uploadCover(bookId, file) {
  const form = new FormData();
  form.append('file', file);                       // same name as @RequestParam("file")
  const res = await fetch('/api/books/' + bookId + '/cover', { method: 'POST', body: form });
  const body = await res.json();
  if (!res.ok) throw new Error(body.detail ?? 'Upload failed');
  return body.url;
}

// <input type="file" accept="image/png,image/jpeg" onChange={e => uploadCover(1, e.target.files[0])} />
`);
const LOI_BOUNDARY = out(`
FileUploadException: the request was rejected because no multipart boundary was found
`);

const BAI = baiMoi({
  so: '5.7', slug: 'sb-5-7-tai-anh-len',
  ten: ['Uploading images: size limits, real type checks, safe names', 'Tải ảnh lên: giới hạn dung lượng, kiểm loại thật, tên tệp an toàn'],
  nhan: ['Chapter 5 · Lesson 5.7', 'Chương 5 · Bài 5.7'],
  moTa: 'Nhận ảnh bằng MultipartFile: giới hạn dung lượng (413), kiểm loại bằng nội dung chứ không tin đuôi tệp (415), tự đặt tên bằng UUID, lưu ngoài thư mục mã và trả ảnh ra an toàn. Mười mấy lệnh curl chạy thật.',
  than: (t, en) => `<p class="lead">${t(
    'Avatars, book covers, photos of a broken machine: almost every project has an upload button. It is also the easiest place to let a stranger put a file on your server. In this lesson you build one that accepts JPEG and PNG, refuses everything else with a clear message, and gives the image back.',
    'Ảnh đại diện, bìa sách, ảnh chụp máy hỏng: gần như dự án nào cũng có nút tải ảnh. Đây cũng là chỗ dễ để người lạ đặt một tệp lên máy chủ của bạn nhất. Trong bài này bạn dựng một API nhận JPEG và PNG, từ chối mọi thứ khác kèm lời báo rõ ràng, rồi trả ảnh ra.')}</p>
<h3>${t('Goals', 'Mục tiêu')}</h3>
${ds([
    t('Receive a file with <code>MultipartFile</code> and set a size limit.', 'Nhận tệp bằng <code>MultipartFile</code> và đặt giới hạn dung lượng.'),
    t('Decide the type from the content of the file, not from its name.', 'Xác định loại tệp từ nội dung bên trong, không từ tên tệp.'),
    t('Save it outside the source code, under a name you create.', 'Lưu tệp ngoài thư mục mã, với tên do bạn tạo ra.'),
    t('Answer 400, 413 and 415 correctly.', 'Trả đúng 400, 413 và 415.'),
  ])}
<p>${t('You need', 'Bạn cần học trước')} ${lk('sb-5-2-exception-handler-spring', t('lesson 5.2 (one error format)', 'bài 5.2 (một định dạng lỗi)'))}.</p>

<h3>${t('How a file travels', 'Tệp đi trong request thế nào')}</h3>
<p>${t(
    'JSON is text, so it is a poor box for an image. Browsers send files in another format, <strong>multipart/form-data</strong>: the body is cut into parts, and a line called the <strong>boundary</strong> marks where each part ends.',
    'JSON là chữ, nên không hợp để đựng ảnh. Trình duyệt gửi tệp theo định dạng khác tên là <strong>multipart/form-data</strong>: phần thân được chia thành nhiều khúc, và một dòng gọi là <strong>boundary</strong> (dòng ngăn) đánh dấu chỗ mỗi khúc kết thúc.')}</p>
${HTTP_THO}
<p>${t(
    'Look at the two lines the sender controls: <code>filename</code> and <code>Content-Type</code>. Anybody can type anything there. Spring gives them to you as <code>getOriginalFilename()</code> and <code>getContentType()</code>. Treat both as gossip, not as facts.',
    'Hãy nhìn hai thứ do người gửi tự ghi: <code>filename</code> và <code>Content-Type</code>. Ai cũng gõ gì vào đó cũng được. Spring đưa chúng cho bạn qua <code>getOriginalFilename()</code> và <code>getContentType()</code>. Hãy coi cả hai là lời đồn, không phải sự thật.')}</p>

<h3>${t('Step 1: limits and a folder', 'Bước 1: giới hạn và thư mục lưu')}</h3>
<p><code>application.properties</code>:</p>
${props(TAI['application.properties'])}
${ds([
    t('Spring Boot already has limits: 1 MB per file and 10 MB per request. Phone photos are often larger than 1 MB, so set your own number.', 'Spring Boot có sẵn giới hạn: 1 MB mỗi tệp và 10 MB mỗi request. Ảnh chụp điện thoại thường hơn 1 MB, nên bạn tự đặt con số của mình.'),
    t('The folder is <strong>outside</strong> the project. Inside <code>src</code> it would end up in Git, and in a jar file you cannot write at all.', 'Thư mục nằm <strong>ngoài</strong> dự án. Để trong <code>src</code> thì ảnh sẽ lọt vào Git, còn khi chạy bằng tệp jar thì không ghi vào đó được.'),
    t('In Docker, mount a volume at that path. Otherwise every new version of the app loses all images.', 'Trong Docker, hãy gắn một volume vào đường dẫn đó. Nếu không, mỗi lần đưa bản mới lên là mất hết ảnh.'),
  ])}

<h3>${t('Step 2: check, name, save', 'Bước 2: kiểm, đặt tên, lưu')}</h3>
${mo('ImageStorage.java', java(TAI.ImageStorage), true)}
${mo('BadImageException.java', java(TAI.BadImageException))}
<p>${t('Four decisions are hidden in this class:', 'Lớp này có bốn quyết định đáng chú ý:')}</p>
${ds([
    `<strong>${t('The type comes from the content.', 'Loại tệp lấy từ nội dung.')}</strong> ${t('Every PNG starts with the same 8 bytes, and every JPEG with <code>FF D8 FF</code>. <code>ImageIO.getImageReaders</code> looks at those bytes. Renaming a file does not change them.', 'Mọi tệp PNG bắt đầu bằng cùng 8 byte, mọi tệp JPEG bắt đầu bằng <code>FF D8 FF</code>. <code>ImageIO.getImageReaders</code> nhìn vào các byte đó. Đổi tên tệp không làm chúng thay đổi.')}`,
    `<strong>${t('An allow list, not a block list.', 'Danh sách cho phép, không phải danh sách cấm.')}</strong> ${t('We name the two types we accept. A list of forbidden types always forgets one. SVG is not accepted on purpose: it is an XML file that can carry a script.', 'Ta ghi ra hai loại được nhận. Danh sách cấm thì kiểu gì cũng sót. SVG cố ý không nhận: đó là tệp XML và có thể chứa script.')}`,
    `<strong>${t('We count pixels before opening the image.', 'Đếm số điểm ảnh trước khi mở ảnh.')}</strong> ${t('A PNG of 65 bytes can claim to be 60,000 × 60,000. Opening it would need more than 10 GB of memory. We read only the header and refuse.', 'Một tệp PNG 65 byte có thể khai kích thước 60.000 × 60.000. Mở nó ra cần hơn 10 GB bộ nhớ. Ta chỉ đọc phần đầu tệp rồi từ chối.')}`,
    `<strong>${t('The name is ours.', 'Tên tệp do ta đặt.')}</strong> ${t('A random <code>UUID</code> plus the extension we chose. Two users can both send <code>image.png</code>, and a name such as <code>../../../evil.png</code> never touches the disk.', 'Một <code>UUID</code> ngẫu nhiên cộng đuôi do ta chọn. Hai người cùng gửi <code>image.png</code> cũng không đè nhau, và cái tên như <code>../../../evil.png</code> không bao giờ chạm tới ổ đĩa.')}`,
  ])}

<h3>${t('Step 3: the two endpoints', 'Bước 3: hai endpoint')}</h3>
${mo('CoverController.java', java(TAI.CoverController), true)}
<p>${t(
    'The database should hold only the file name, never the bytes. Here a map plays that role so that the lesson runs without a database. In your project, add a column such as <code>cover_file</code> to the table.',
    'Cơ sở dữ liệu chỉ nên giữ tên tệp, không giữ nội dung ảnh. Ở đây một map đóng vai đó để bài chạy được mà không cần cơ sở dữ liệu. Trong dự án của bạn, hãy thêm một cột như <code>cover_file</code> vào bảng.')}</p>
<p>${t(
    'When giving the image back, we say the type ourselves and add <code>nosniff</code>, which tells the browser not to guess. An image with a script glued to its end is still shown as an image. The name never changes for the same image, so the browser may keep it for 30 days.',
    'Khi trả ảnh ra, ta tự ghi loại tệp và thêm <code>nosniff</code>, nghĩa là bảo trình duyệt đừng đoán. Một ảnh bị dán thêm script ở cuối vẫn chỉ được hiện như ảnh. Một tên luôn ứng với đúng một ảnh, nên trình duyệt được giữ lại 30 ngày.')}</p>

<h3>${t('Step 4: clear errors', 'Bước 4: báo lỗi rõ ràng')}</h3>
${mo('UploadErrors.java', java(TAI.UploadErrors), true)}
${bang([t('Status', 'Mã'), t('When', 'Khi nào'), t('Who decides', 'Ai quyết định')], [
    ['400', t('no part named <code>file</code>, or an empty file', 'không có phần tên <code>file</code>, hoặc tệp rỗng'), t('Spring / your service', 'Spring / service của bạn')],
    ['413 Content Too Large', t('larger than the limit', 'lớn hơn giới hạn'), t('Tomcat, before your controller runs', 'Tomcat, trước khi controller chạy')],
    ['415 Unsupported Media Type', t('not a JPEG or PNG inside, or the body is not multipart', 'bên trong không phải JPEG hay PNG, hoặc thân request không phải multipart'), t('your service / Spring', 'service của bạn / Spring')],
  ])}
${mo(t('Main class and pom.xml', 'Lớp chính và pom.xml'), `${java(TAI.CoverApplication)}<p>${t('Only one starter is needed: <code>spring-boot-starter-webmvc</code>. All classes go in the package <code>com.example.covers</code>.', 'Chỉ cần một starter: <code>spring-boot-starter-webmvc</code>. Mọi lớp nằm trong gói <code>com.example.covers</code>.')}</p>`)}

<h3>${t('Run it', 'Chạy thử')}</h3>
${TAO_ANH}
<p>${t('The normal path. The image that comes back is the same, byte for byte:', 'Đường đi bình thường. Ảnh nhận về giống hệt ảnh đã gửi, từng byte:')}</p>
${CHAY1}
<p>${t('Then the bad inputs. The second one even lies about its type:', 'Rồi tới các đầu vào xấu. Cái thứ hai còn khai gian cả loại tệp:')}</p>
${CHAY2}
<p>${t(
    'Look into the folder afterwards. There is exactly one file: the last good image. The older ones were deleted when the cover was replaced, and none of the refused files was kept.',
    'Sau đó hãy mở thư mục lưu ảnh. Trong đó chỉ có đúng một tệp: ảnh hợp lệ cuối cùng. Các ảnh cũ đã bị xoá khi bìa được thay, và không tệp bị từ chối nào còn lại.')}</p>

<h3>${t('From a web page', 'Gọi từ trang web')}</h3>
${FORM_JS}
${luuY(t('Trap: do not set Content-Type yourself.', 'Bẫy: đừng tự đặt Content-Type.'), t(
    'If you add <code>headers: { "Content-Type": "multipart/form-data" }</code>, the boundary is missing. We tried it: the API answered 500, and the server log said:',
    'Nếu bạn thêm <code>headers: { "Content-Type": "multipart/form-data" }</code> thì thiếu mất boundary. Chúng tôi đã thử: API trả 500 và log của máy chủ ghi:'))}
${LOI_BOUNDARY}
<p>${t('Leave the header out. <code>fetch</code> writes it for you, with the right boundary. The <code>accept</code> attribute only helps the user choose; it is not a check.', 'Hãy bỏ header đó đi. <code>fetch</code> sẽ tự ghi, kèm đúng boundary. Thuộc tính <code>accept</code> chỉ giúp người dùng chọn tệp cho tiện, không phải là kiểm tra.')}</p>

<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${bang([t('What you see', 'Bạn thấy'), t('Cause and fix', 'Nguyên nhân và cách sửa')], [
    [`400 <code>Required part 'file' is not present</code>`, t('The name in the form is not the name in <code>@RequestParam</code>.', 'Tên trong form khác tên trong <code>@RequestParam</code>.')],
    [t('413 for a normal photo', '413 với một ảnh bình thường'), t('You still have the default 1 MB. Raise <code>max-file-size</code>, and keep <code>max-request-size</code> larger than it. If nginx stands in front, it has its own limit (<code>client_max_body_size</code>).', 'Bạn vẫn dùng mức mặc định 1 MB. Tăng <code>max-file-size</code>, và để <code>max-request-size</code> lớn hơn nó. Nếu phía trước có nginx thì nginx cũng có giới hạn riêng (<code>client_max_body_size</code>).')],
    [t('A WebP image gets 415', 'Ảnh WebP bị 415'), t('Java 21 cannot read WebP by itself, so this code refuses it. Accept it only if you add a library that reads it.', 'Java 21 không tự đọc được WebP nên mã này từ chối. Chỉ nhận WebP khi bạn thêm thư viện đọc được nó.')],
    [t('Images vanish after a deploy', 'Ảnh biến mất sau khi đưa bản mới lên'), t('They were stored inside the container. Use a volume, or an object store such as S3.', 'Ảnh nằm trong container. Hãy dùng volume, hoặc kho đối tượng như S3.')],
    [t('Anyone can change any cover', 'Ai cũng đổi được bìa của bất kỳ cuốn nào'), `${t('The endpoint has no sign-in yet. Add it in Chapter 9, and check the owner as in', 'Endpoint này chưa có đăng nhập. Thêm ở Chương 9, và kiểm chủ sở hữu như')} ${lk('sb-10-2-idor', t('lesson 10.2', 'bài 10.2'))}.`],
  ])}

<h3>${t('Your turn', 'Tự làm')}</h3>
${ds([
    t('Build the project and run all the commands above. Your status codes must match.', 'Dựng dự án và chạy hết các lệnh trên. Mã trạng thái của bạn phải khớp.'),
    `${t('Phone photos can contain the place where they were taken (EXIF data). Save the image without it.', 'Ảnh điện thoại có thể chứa nơi chụp (dữ liệu EXIF). Hãy lưu ảnh mà bỏ phần đó đi.')} ${mo(t('Hint', 'Gợi ý'), `<p>${t('Read the pixels with <code>ImageIO.read</code> and write a new file with <code>ImageIO.write</code>. Only the pixels are copied. This also removes anything glued to the end of the file. Check a photo that was taken upright: the rotation is stored in EXIF too.', 'Đọc điểm ảnh bằng <code>ImageIO.read</code> rồi ghi tệp mới bằng <code>ImageIO.write</code>. Chỉ điểm ảnh được chép sang. Cách này cũng bỏ mọi thứ bị dán vào cuối tệp. Nhớ thử một ảnh chụp dọc: chiều xoay cũng nằm trong EXIF.')}</p>`)}`,
    `${t('Create a 300-pixel-wide thumbnail for the list page.', 'Tạo ảnh nhỏ rộng 300 điểm ảnh cho trang danh sách.')} ${mo(t('Hint', 'Gợi ý'), `<p>${t('<code>BufferedImage</code>, then <code>Graphics2D.drawImage(image, 0, 0, w, h, null)</code>. Keep the ratio between width and height.', '<code>BufferedImage</code>, rồi <code>Graphics2D.drawImage(image, 0, 0, w, h, null)</code>. Giữ đúng tỉ lệ rộng và cao.')}</p>`)}`,
    `<strong>${t('In your own project', 'Trong dự án của bạn')}</strong> ${t('(requirements only): one thing in your project has a photo. Only its owner or a staff member may change it; at most 2 MB; JPEG and PNG only; the old file is removed; an error message is shown next to the button.', '(chỉ nêu yêu cầu): một đối tượng trong dự án có ảnh. Chỉ chủ của nó hoặc nhân viên được đổi; tối đa 2 MB; chỉ JPEG và PNG; tệp cũ được dọn; lỗi hiện ngay cạnh nút tải.')}`,
  ], 'ol')}
<p><strong>${t('How to know you are done:', 'Tự kiểm đã đúng chưa:')}</strong> ${t('a renamed text file gets 415, a 3 MB photo gets 413, the image you download equals the one you sent, and the upload folder does not appear in <code>git status</code>.', 'tệp chữ đổi tên bị 415, ảnh 3 MB bị 413, ảnh tải về giống ảnh đã gửi, và thư mục ảnh không xuất hiện trong <code>git status</code>.')}</p>

<h3>${t('Words to keep', 'Thuật ngữ')}</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">multipart/form-data</span><span class="v">${t('a request body cut into parts; the usual way to send files', 'thân request chia thành nhiều phần; cách thường dùng để gửi tệp')}</span></div>
  <div class="kv"><span class="k">boundary</span><span class="v">${t('the line that separates the parts', 'dòng ngăn giữa các phần')}</span></div>
  <div class="kv"><span class="k">magic bytes</span><span class="v">${t('the first bytes of a file; they show its real type', 'các byte đầu tệp; cho biết loại thật')}</span></div>
  <div class="kv"><span class="k">path traversal</span><span class="v">${t('using <code>../</code> in a name to reach other folders', 'dùng <code>../</code> trong tên để với sang thư mục khác')}</span></div>
</div>
<p>${lk('sb-5-8-quiz-tai-anh', t('Take the quiz for this lesson', 'Làm bài kiểm tra của bài này'))}.</p>
<p><em>${t(
    'Run for real on 26 December 2026 with Spring Boot 4.1.2 and again with 4.2.1, OpenJDK 21.0.9. The status codes were the same. With 4.1.2 the error body also has an <code>instance</code> field; with 4.2.1 it does not. The nginx limit and S3 are advice, not something we ran here. The short JavaScript function was checked with <code>fetch</code> in Node 22, not in a browser.',
    'Đã chạy thật ngày 26/12/2026 với Spring Boot 4.1.2 rồi chạy lại với 4.2.1, OpenJDK 21.0.9. Mã trạng thái giống nhau. Với 4.1.2, thân lỗi có thêm trường <code>instance</code>; với 4.2.1 thì không. Giới hạn của nginx và S3 là lời khuyên, chưa chạy ở đây. Hàm JavaScript ngắn được kiểm bằng <code>fetch</code> của Node 22, chưa thử trên trình duyệt.')}</em></p>`,
});

const QUIZ = quizMoi({
  so: '5.8', slug: 'sb-5-8-quiz-tai-anh', ten: ['Quiz: uploading images', 'Kiểm tra: tải ảnh lên'], nhan: ['Chapter 5 · Quiz', 'Chương 5 · Kiểm tra'],
  moTa: 'Tám câu về multipart, giới hạn dung lượng, kiểm loại thật, đặt tên tệp và mã 400/413/415.',
  cau: [
    Q('5b-1', 'Someone renames notes.html to cover.png and uploads it. Which check catches it?|||Ai đó đổi tên notes.html thành cover.png rồi tải lên. Phép kiểm nào phát hiện được?', ['Checking the file extension|||Kiểm tra phần mở rộng của file', 'Checking getContentType() for image/png|||Kiểm tra getContentType() có phải image/png', 'Checking the first bytes of the file|||Kiểm tra những byte đầu của file', 'Checking the accept attribute on the input|||Kiểm tra thuộc tính accept trên input'], 2, 'The name and the type are written by the sender. Only the content tells the truth.|||Tên và loại do người gửi ghi. Chỉ nội dung mới nói thật.'),
    Q('5b-2', 'A photo is larger than max-file-size. Which status should the client get?|||Ảnh lớn hơn max-file-size. Phía gọi nên nhận mã nào?', ['400', '404', '413', '415'], 2, '413 Content Too Large. It is decided before your controller runs.|||413 Content Too Large. Việc này được quyết định trước khi controller chạy.'),
    Q('5b-3', 'The content is a GIF but you accept only JPEG and PNG. Which status fits?|||Nội dung là GIF nhưng bạn chỉ nhận JPEG và PNG. Mã nào hợp?', ['401', '409', '413', '415'], 3, '415 Unsupported Media Type: the server understands the request but refuses this type.|||415 Unsupported Media Type: máy chủ hiểu yêu cầu nhưng không nhận loại này.'),
    Q('5b-4', 'Why save the file as a random UUID and not as getOriginalFilename()?|||Vì sao lưu tệp bằng UUID ngẫu nhiên mà không dùng getOriginalFilename()?', ['UUIDs load faster|||UUID tải nhanh hơn', 'The original name can clash or contain ../|||Tên gốc có thể trùng nhau hoặc chứa ../', 'Spring requires a UUID to serve uploaded files|||Spring yêu cầu UUID để phục vụ file tải lên', 'It makes the image smaller|||Làm ảnh nhẹ hơn'], 1, 'Two people may send image.png, and a hostile name can point to another folder.|||Hai người có thể cùng gửi image.png, và một cái tên có ý xấu có thể trỏ sang thư mục khác.'),
    Q('5b-5', 'In JavaScript you send a FormData and set the header Content-Type: multipart/form-data by hand. What happens?|||Trong JavaScript bạn gửi FormData và tự đặt header Content-Type: multipart/form-data. Chuyện gì xảy ra?', ['Nothing special|||Không có gì đặc biệt', 'The server cannot split the parts without a boundary|||Server thiếu boundary nên không tách được các phần', 'The file is sent twice|||Tệp bị gửi hai lần', 'The browser adds the generated boundary to the supplied header|||Trình duyệt thêm boundary vừa tạo vào header bạn đặt'], 1, 'In the lesson this gave a 500. Leave the header out and fetch writes it correctly.|||Trong bài, việc này gây lỗi 500. Bỏ header đi thì fetch tự ghi đúng.'),
    Q('5b-6', 'Why must the upload folder be outside the project folder?|||Vì sao thư mục ảnh phải nằm ngoài thư mục dự án?', ['Images are faster there|||Ở đó ảnh nhanh hơn', 'The source tree is read-only even during development|||Cây mã nguồn chỉ cho phép đọc ngay cả khi phát triển', 'Java can only read files outside the project directory|||Java chỉ đọc được file ở thư mục ngoài dự án', 'Tomcat clears the project directory at startup|||Tomcat xoá thư mục dự án khi khởi động'], 1, 'Data made by users is not source code. It needs its own place and its own backup.|||Dữ liệu người dùng tạo ra không phải mã nguồn. Nó cần chỗ riêng và bản sao lưu riêng.'),
    Q('5b-7', 'A 65-byte PNG claims to be 60,000 × 60,000 pixels. What does our code do?|||Một PNG 65 byte khai là 60.000 × 60.000 điểm ảnh. Mã của ta làm gì?', ['Opens it and runs out of memory|||Mở ra và hết bộ nhớ', 'Accepts it based on the small size of the uploaded file|||Chấp nhận vì file tải lên có dung lượng nhỏ', 'Reads the size from the header and refuses|||Đọc kích thước ở phần đầu tệp rồi từ chối', 'Makes it smaller|||Thu nhỏ lại'], 2, 'The file size and the picture size are two different limits. You need both.|||Dung lượng tệp và kích thước hình là hai giới hạn khác nhau. Bạn cần cả hai.'),
    Q('5b-8', 'What should the books table store for a cover?|||Bảng books nên lưu gì cho bìa sách?', ['The bytes of the image|||Nội dung ảnh', 'The file name we created|||Tên tệp do ta tạo', 'The full path on the developer\'s computer|||Đường dẫn đầy đủ trên máy của lập trình viên', 'The name typed by the user|||Tên người dùng gõ'], 1, 'With only the name, you can move the folder or change to S3 without touching the rows.|||Chỉ lưu tên thì bạn có thể dời thư mục hoặc chuyển sang S3 mà không phải sửa từng dòng.'),
  ],
});
export default [BAI, QUIZ];
